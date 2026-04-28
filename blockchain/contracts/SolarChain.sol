// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract SolarChain is ReentrancyGuard {
    address public admin;
    uint256 public constant CREDIT_PRICE = 0.001 ether;

    struct Producer {
        string name;
        string location;
        bool registered;
        bool verified;
        uint256 totalEnergyGenerated; // in kWh
        uint256 availableCredits;
        uint256 totalCreditsSold;
        uint256 totalEarnings;
    }

    struct Buyer {
        uint256 totalCreditsPurchased;
        uint256 totalSpent;
    }

    struct Transaction {
        address buyer;
        address producer;
        uint256 creditAmount;
        uint256 ethAmount;
        uint256 timestamp;
    }

    mapping(address => Producer) public producers;
    mapping(address => Buyer) public buyers;
    
    address[] public producerAddresses;
    Transaction[] public transactions;

    // Platform Statistics
    uint256 public totalProducers;
    uint256 public verifiedProducersCount;
    uint256 public totalEnergyGeneratedPlatform;
    uint256 public totalCreditsSoldPlatform;
    uint256 public totalEthVolume;

    event ProducerRegistered(address indexed producer, string name, string location);
    event ProducerVerified(address indexed producer);
    event EnergyRecorded(address indexed producer, uint256 kwh, uint256 creditsGenerated);
    event CreditsPurchased(address indexed buyer, address indexed producer, uint256 creditAmount, uint256 ethAmount);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    modifier onlyVerifiedProducer() {
        require(producers[msg.sender].verified, "Producer is not verified");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function registerProducer(string memory _name, string memory _location) external {
        require(!producers[msg.sender].registered, "Producer already registered");
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(bytes(_location).length > 0, "Location cannot be empty");

        producers[msg.sender] = Producer({
            name: _name,
            location: _location,
            registered: true,
            verified: false,
            totalEnergyGenerated: 0,
            availableCredits: 0,
            totalCreditsSold: 0,
            totalEarnings: 0
        });

        producerAddresses.push(msg.sender);
        totalProducers++;

        emit ProducerRegistered(msg.sender, _name, _location);
    }

    function verifyProducer(address _producerAddress) external onlyAdmin {
        require(producers[_producerAddress].registered, "Producer not registered");
        require(!producers[_producerAddress].verified, "Producer already verified");

        producers[_producerAddress].verified = true;
        verifiedProducersCount++;

        emit ProducerVerified(_producerAddress);
    }

    function recordEnergy(uint256 _kwh) external onlyVerifiedProducer {
        require(_kwh > 0, "Energy amount must be greater than 0");

        producers[msg.sender].totalEnergyGenerated += _kwh;
        producers[msg.sender].availableCredits += _kwh;
        totalEnergyGeneratedPlatform += _kwh;

        emit EnergyRecorded(msg.sender, _kwh, _kwh);
    }

    function buyCredits(address _producerAddress, uint256 _creditAmount) external payable nonReentrant {
        require(_creditAmount > 0, "Credit amount must be greater than 0");
        require(producers[_producerAddress].verified, "Producer not verified");
        require(producers[_producerAddress].availableCredits >= _creditAmount, "Not enough credits available");
        
        uint256 requiredEth = _creditAmount * CREDIT_PRICE;
        require(msg.value == requiredEth, "Incorrect ETH amount sent");

        // Update producer balances
        producers[_producerAddress].availableCredits -= _creditAmount;
        producers[_producerAddress].totalCreditsSold += _creditAmount;
        producers[_producerAddress].totalEarnings += msg.value;

        // Update buyer balances
        buyers[msg.sender].totalCreditsPurchased += _creditAmount;
        buyers[msg.sender].totalSpent += msg.value;

        // Update platform stats
        totalCreditsSoldPlatform += _creditAmount;
        totalEthVolume += msg.value;

        // Record transaction
        transactions.push(Transaction({
            buyer: msg.sender,
            producer: _producerAddress,
            creditAmount: _creditAmount,
            ethAmount: msg.value,
            timestamp: block.timestamp
        }));

        // Transfer ETH to producer
        (bool success, ) = payable(_producerAddress).call{value: msg.value}("");
        require(success, "ETH transfer failed");

        emit CreditsPurchased(msg.sender, _producerAddress, _creditAmount, msg.value);
    }

    function getProducer(address _producerAddress) external view returns (Producer memory) {
        return producers[_producerAddress];
    }

    function getBuyer(address _buyerAddress) external view returns (Buyer memory) {
        return buyers[_buyerAddress];
    }

    function getAllProducers() external view returns (address[] memory, Producer[] memory) {
        Producer[] memory allProducers = new Producer[](producerAddresses.length);
        for (uint256 i = 0; i < producerAddresses.length; i++) {
            allProducers[i] = producers[producerAddresses[i]];
        }
        return (producerAddresses, allProducers);
    }

    function getAllTransactions() external view returns (Transaction[] memory) {
        return transactions;
    }

    function getPlatformStats() external view returns (
        uint256 _totalProducers,
        uint256 _verifiedProducersCount,
        uint256 _totalEnergyGenerated,
        uint256 _totalCreditsSold,
        uint256 _totalEthVolume
    ) {
        return (
            totalProducers,
            verifiedProducersCount,
            totalEnergyGeneratedPlatform,
            totalCreditsSoldPlatform,
            totalEthVolume
        );
    }
}
