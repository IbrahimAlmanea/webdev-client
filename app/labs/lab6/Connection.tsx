"use client";

import axios from "axios";
import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function Connection() {
  const [status, setStatus] = useState(null);

  const readConnectionStatus = async () => {
    const response = await axios.get(`${HTTP_SERVER}/lab6/connection`);
    if (!response.data) setStatus(null);
    setStatus(response.data);
  };

  return (
    <div>
      <div>
        <h3>MongoDB connection</h3>
        <button
          type="button"
          onClick={readConnectionStatus}
        >
          Read connection status
        </button>
        {status && <pre>{JSON.stringify(status, null, 2)}</pre>}
      </div>
    </div>
  );
}