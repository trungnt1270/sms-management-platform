export function LoginPage() {
  return (
    <div className="login-page">
      <div className="login-box">
        <div className="login-logo">Enterprise SMS</div>
        <div className="card">
          <div className="card-body login-card-body">
            <form>
              <div className="input-group mb-3">
                <input type="email" className="form-control" placeholder="Email" />
              </div>
              <div className="input-group mb-3">
                <input type="password" className="form-control" placeholder="Password" />
              </div>
              <button type="button" className="btn btn-primary btn-block">
                Sign in
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
