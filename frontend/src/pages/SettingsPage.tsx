export function SettingsPage() {
  return (
    <>
      <h1 className="mb-3">Settings</h1>
      <div className="row">
        {['Users', 'Roles', 'Permissions', 'Brandnames', 'Templates', 'Audit Logs'].map((item) => (
          <div className="col-md-4" key={item}>
            <div className="card">
              <div className="card-body">
                <h3 className="card-title report-title">{item}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
