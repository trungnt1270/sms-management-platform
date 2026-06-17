const widgets = [
  { label: 'SMS Sent Today', value: '0', tone: 'info' },
  { label: 'SMS Sent This Month', value: '0', tone: 'success' },
  { label: 'Delivery Rate', value: '0%', tone: 'primary' },
  { label: 'Failed Rate', value: '0%', tone: 'danger' },
];

export function DashboardPage() {
  return (
    <>
      <div className="row align-items-center mb-3">
        <div className="col">
          <h1 className="m-0">Dashboard</h1>
        </div>
      </div>
      <div className="row">
        {widgets.map((widget) => (
          <div className="col-lg-3 col-md-6" key={widget.label}>
            <div className={`small-box bg-${widget.tone}`}>
              <div className="inner">
                <h3>{widget.value}</h3>
                <p>{widget.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="row">
        <section className="col-lg-7">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Traffic Overview</h3>
            </div>
            <div className="card-body dashboard-panel">No traffic yet</div>
          </div>
        </section>
        <section className="col-lg-5">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Top Brandnames</h3>
            </div>
            <div className="card-body dashboard-panel">No brandname data yet</div>
          </div>
        </section>
      </div>
    </>
  );
}
