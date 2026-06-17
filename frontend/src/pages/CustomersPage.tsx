export function CustomersPage() {
  return (
    <>
      <h1 className="mb-3">Customers</h1>
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <input className="form-control form-control-sm customer-search" placeholder="Search customers" />
          <button className="btn btn-primary btn-sm ml-2">Import</button>
        </div>
        <div className="card-body table-responsive p-0">
          <table className="table table-hover text-nowrap">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Company</th>
                <th>Tags</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={5}>No customers yet</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
