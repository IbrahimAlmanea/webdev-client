import Environment from "./Environment";
import Calculator from "./Calculator";
import HttpClient from "./HttpClient";
import PathParameters from "./PathParameters";
import QueryParameters from "./QueryParameters";
import WorkingWithRemoteArrays from "./WorkingWithRemoteArrays";
import WorkingWithRemoteArraysAsync from "./WorkingWithRemoteArraysAsync";
import WorkingWithRemoteObjects from "./WorkingWithRemoteObjects";
import WorkingWithRemoteObjectsAsync from "./WorkingWithRemoteObjectsAsync";

export default function Lab5() {
  return (
    <div id="wd-lab5">
      <h3>My Node server's GitHub repository</h3>
      <a id="wd-welcome-link" target="_blank" href="https://github.com/IbrahimAlmanea/webdev-server.git">
        https://github.com/IbrahimAlmanea/webdev-server.git
      </a>
      <h3>Root URL of my deployed server for a5</h3>
      <a id="wd-welcome-link" target="_blank" href="https://webdev-server-g62s.onrender.com">
        https://webdev-server-g62s.onrender.com
      </a>

      <br /><br /><br />


      <h2>Lab 5</h2>
      <hr />
      <Calculator/>
      <hr />
      <Environment/>
      <hr />
      <PathParameters/>
      <hr />
      <QueryParameters/>
      <hr />
      <WorkingWithRemoteObjects/>
      <hr />
      <WorkingWithRemoteArrays/>
      <hr />
      <HttpClient/>
      <hr />
      <WorkingWithRemoteObjectsAsync/>
      <hr />
      <WorkingWithRemoteArraysAsync/>
      <hr />
    </div>
  );
}