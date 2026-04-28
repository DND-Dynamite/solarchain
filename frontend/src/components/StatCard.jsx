const StatCard = ({ title, value, icon: Icon, color = "solar", suffix = "" }) => {
  const colorClasses = {
    solar: "bg-solar-100 text-solar-600",
    blue: "bg-blue-100 text-blue-600",
    purple: "bg-purple-100 text-purple-600",
    amber: "bg-amber-100 text-amber-600",
  };

  const bgIconClass = colorClasses[color] || colorClasses.solar;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${bgIconClass}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900">
          {value} <span className="text-base font-normal text-slate-500">{suffix}</span>
        </h3>
      </div>
    </div>
  );
};

export default StatCard;
