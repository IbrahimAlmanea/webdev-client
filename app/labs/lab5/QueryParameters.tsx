"use client";

import { useState } from "react";

export default function QueryParameters() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  return (
    <div>
      <h4>Query Parameters</h4>
      
      <input type="number" value={a}  onChange={(e) => setA(e.target.value)}/>
      <br />
      <input type="number" value={b} onChange={(e) => setB(e.target.value)}/>
      <br />

      
      <a id="wd-query-parameter-add"
        href={`${HTTP_SERVER}/lab5/calculator?operation=add&a=${a}&b=${b}`}>
        Add {a} + {b}
      </a>
      <br />
      <a id="wd-path-parameter-subtract"
        href={`${HTTP_SERVER}/lab5/calculator?operation=subtract&a=${a}&b=${b}`}>
        Subtract {a} - {b}
      </a>
      <br />
      <a id="wd-path-parameter-subtract"
        href={`${HTTP_SERVER}/lab5/calculator?operation=multiply&a=${a}&b=${b}`}>
        multiply {a} x {b}
      </a>
      <br />
      <a id="wd-path-parameter-subtract"
        href={`${HTTP_SERVER}/lab5/calculator?operation=devide&a=${a}&b=${b}`}>
        devide {a} / {b}
      </a>
    </div>
  );
}

