import Connection from "./Connection";
import Todos from "./Todos";

export default function Lab6() {
    return (
        <div id="wd-lab6">
            <h3>My Node server&apos;s GitHub repository</h3>
            <a id="wd-welcome-link" target="_blank" href="https://github.com/IbrahimAlmanea/webdev-server.git">
                https://github.com/IbrahimAlmanea/webdev-server.git
            </a>
            <h3>Root URL of my deployed server for a6</h3>
            <a id="wd-welcome-link" target="_blank" href="https://a6-2ho6.onrender.com">
                https://a6-2ho6.onrender.com
            </a>

            <br /><br /><br />


            <h1>Lab 6</h1>
            <Connection />
            <hr />
            <Todos />
            <hr />
        </div>
    );
}