export function CampaignsPage() {
  return (
    <>
      <h1 className="mb-3">Campaigns</h1>
      <div className="card">
        <div className="card-header">
          <button className="btn btn-primary btn-sm">Create Campaign</button>
        </div>
        <div className="card-body table-responsive p-0">
          <table className="table table-hover text-nowrap">
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Schedule</th>
                <th>Recipients</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={4}>No campaigns yet</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
