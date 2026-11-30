"use client";

import { useState } from "react";

export default function PathParameters() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  return (
    <div>
      <h4>Path Parameters</h4>
      
      <input type="number" value={a}  onChange={(e) => setA(e.target.value)}/>
      <br />
      <input type="number" value={b} onChange={(e) => setB(e.target.value)}/>
      <br />

      
      <a id="wd-path-parameter-add"
        href={`${HTTP_SERVER}/lab5/add/${a}/${b}`}>
        Add {a} + {b}
      </a>
      <br />
      <a id="wd-path-parameter-subtract"
        href={`${HTTP_SERVER}/lab5/subtract/${a}/${b}`}>
        Subtract {a} - {b}
      </a>
      <br />
      <a id="wd-path-parameter-subtract"
        href={`${HTTP_SERVER}/lab5/multiply/${a}/${b}`}>
        multiply {a} x {b}
      </a>
      <br />
      <a id="wd-path-parameter-subtract"
        href={`${HTTP_SERVER}/lab5/devide/${a}/${b}`}>
        devide {a} / {b}
      </a>
    </div>
  );
}

