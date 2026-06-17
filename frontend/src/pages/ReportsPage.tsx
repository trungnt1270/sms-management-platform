const reports = ['SMS Traffic Report', 'Campaign Report', 'Customer Usage Report', 'Revenue Report', 'Delivery Report'];

export function ReportsPage() {
  return (
    <>
      <h1 className="mb-3">Reports</h1>
      <div className="row">
        {reports.map((report) => (
          <div className="col-md-6 col-xl-4" key={report}>
            <div className="card">
              <div className="card-body">
                <h3 className="card-title report-title">{report}</h3>
                <button className="btn btn-outline-primary btn-sm float-right">Export</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
