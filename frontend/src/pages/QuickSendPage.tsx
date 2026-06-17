import { Send } from 'lucide-react';

export function QuickSendPage() {
  return (
    <>
      <h1 className="mb-3">Quick Send</h1>
      <div className="card">
        <div className="card-body">
          <div className="form-row">
            <div className="form-group col-md-6">
              <label>Brandname</label>
              <select className="form-control">
                <option>Approved brandname</option>
              </select>
            </div>
            <div className="form-group col-md-6">
              <label>Receiver Number</label>
              <input className="form-control" placeholder="+84901234567" />
            </div>
          </div>
          <div className="form-group">
            <label>Message Content</label>
            <textarea className="form-control" rows={5} placeholder="Enter SMS content" />
          </div>
          <div className="form-group">
            <label>Schedule Time</label>
            <input type="datetime-local" className="form-control" />
          </div>
          <button className="btn btn-primary">
            <Send size={16} className="mr-1" />
            Send
          </button>
        </div>
      </div>
    </>
  );
}
