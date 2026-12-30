import { writeFileSync } from 'node:fs';

const github = 'https://github.com/ConnKit/connkit';
const source = github + '/tree/a5f9670';
const logo = '<a class="logo" href="index.html"><img width="34" height="34" alt="" src="assets/logo.svg">ConnKit</a>';
const links = [['quickstart','Quickstart'],['guide','Build a buzzer'],['sdk','SDK reference'],['relay','Local relay']];
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function code(s, label='TypeScript') {
  const html = escape(s).replace(/"[^"\n]*"|\b(import|from|const|let|await|if|return|interface|throw|new|typeof|false|true|null)\b/g,
    (m,k) => k ? '<b>'+m+'</b>' : '<i>'+m+'</i>');
  return `<figure><figcaption>${label}<button>Copy</button></figcaption><pre><code>${html}</code></pre></figure>`;
}
function page(id,title,description,content) {
  const home = id === 'index';
  const next = links[links.findIndex(([slug])=>slug===id)+1];
  const sidebar = links.map(([slug,name])=>`<a ${slug===id?'aria-current="page"':''} href="${slug}.html">${name}</a>`).join('');
  writeFileSync('docs/'+id+'.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · ConnKit</title><meta name="description" content="${description}">
<link rel="canonical" href="https://connkit.dev/${home?'':id+'.html'}">
<link rel="icon" href="assets/logo.svg"><link rel="stylesheet" href="assets/style.css"><script defer src="assets/copy.js"></script></head>
<body><header><div class="wrap">${logo}<nav><a href="quickstart.html">Docs</a><a href="sdk.html">SDK reference</a><a href="${github}">GitHub ↗</a></nav></div></header>
<main class="wrap ${home?'':'docs'}">${home?content:`<aside><small>Documentation</small>${sidebar}</aside><article><small>ConnKit / Docs</small><h1>${title}</h1><p class="lead">${description}</p>${content}
<a class="next" href="${next?next[0]:'index'}.html">${next?'Next · '+next[1]:'Back to ConnKit'} →</a></article>`}</main>
<footer class="wrap">${logo}<a href="https://github.com/ConnKit/docs-site">Website source ↗</a></footer></body></html>\n`);
}
const features = [
 ['M3 4h18v13H3zM8 21h8m-4-4v4','Host from a browser','Run the rules, keep score and pick the winner on the host page.'],
 ['M6 2h12v20H6zM11 18h2','Join from a phone','Share a room code or QR link. Players open your controls in their browser.'],
 ['M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18','Send typed events','Define inputs and replies in TypeScript. Send a private result or update the whole room.']
];
const client = `import { createClient } from "@connkit/sdk";

interface Quiz {
  input: { buzz: number };
  output: { open: number; winner: string };
}

export const app = createClient<Quiz>({
  appId: "quiz",
  validate: {
    input: {
      buzz(value) {
        if (typeof value !== "number" || !Number.isSafeInteger(value)) {
          throw new Error("Invalid round");
        }
        return value;
      }
    }
  }
});`;
const host = `import { app } from "./shared";

const room = await app.host();
console.log(room.code, room.joinUrl("join/"));

let round = 0;
let open = false;
room.on("buzz", (player, number) => {
  if (!open || number !== round) return;
  open = false;
  room.broadcast("winner", player.id);
});

document.querySelector("button")!.onclick = () => {
  open = true;
  room.broadcast("open", ++round);
};`;
const player = `import { app } from "./shared";

const code = new URLSearchParams(location.search).get("code");
if (!code) throw new Error("Open the host’s join link");
const me = await app.join(code);
const button = document.querySelector("button")!;
button.disabled = true;

me.on("open", round => {
  button.textContent = "Buzz!";
  button.disabled = false;
  button.onclick = () => {
    button.disabled = true;
    me.send("buzz", round);
  };
});
me.on("winner", id => {
  button.disabled = true;
  button.textContent = id === me.id ? "You won!" : "Round over";
});`;
page('index','Multiplayer for live apps','Build live multiplayer apps with a TypeScript SDK and a local relay. One browser hosts and players join on their phones.',`
<section class="hero"><div><small><span></span> Multiplayer SDK · Early access</small>
<h1>One screen.<br><em>Everyone plays.</em></h1>
<p>Build live multiplayer games and interactive apps with TypeScript. One browser hosts. Everyone else joins from their phone.</p>
<div class="actions"><a class="primary" href="quickstart.html">Get started <span>→</span></a><a href="guide.html">Build a buzzer</a></div></div>
<img class="art" src="assets/room.svg" alt="Three players around a handheld console with a pixel alien"></section>
<section class="features">${features.map(([path,title,body])=>`<div><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg><h2>${title}</h2><p>${body}</p></div>`).join('')}</section>
<section class="example"><div><small>Inside a room</small><h2>First buzz wins.</h2><p>The relay delivers inputs in arrival order. Your host checks the round and announces the first valid buzz to every player.</p><a href="guide.html">See both sides of the game →</a></div>${code(host,'host.ts')}</section>`);
page('quickstart','Quickstart','Run a buzzer game on your laptop and join from a second tab or a phone.',`
<h2>Get the example</h2><p>ConnKit is in development. The SDK and local server ship together in the source tree. Install <a href="https://nodejs.org/">Node.js 24 or later</a>, <a href="https://pnpm.io/installation">pnpm 12</a> and Git. The commands below use the revision these docs cover.</p>
${code(`git clone ${github}.git
cd connkit
git checkout a5f9670
pnpm install --frozen-lockfile
pnpm buzzer`,'Terminal')}
<h2>Play in two tabs</h2><p>Open the printed host URL. Copy the join link from the host screen into a second tab, enter a name and join. The host roster should show one player. Add another tab for a second player.</p>
<p>Open a round on the host, then press Buzz on a player page. The first valid input received by the relay wins. Start another round to reset the buttons.</p>
<h2>Bring in phones</h2><p>Stop the server with Ctrl+C and restart it on a trusted network.</p>${code('pnpm buzzer --lan','Terminal')}
<p>Open the new host URL and scan its QR code from a phone on the same network. LAN traffic is unencrypted. Once dependencies are installed, the example can run offline.</p>
<p>Keep the host page open. Reloading ends the room, and a disconnected player needs to join again. For network issues, see <a href="relay.html">Local relay</a>.</p>`);
page('guide','Build a buzzer','Connect two static pages with a shared event contract. The host opens a round and the players race to buzz in.',`
<p>Start with the <a href="quickstart.html">quickstart checkout</a>. Stop the example server. Create a folder called <code>mini</code> inside <code>examples/buzzer</code> and save the three files below there. This uses the SDK and bundler already installed for the <a href="${source}/examples/buzzer/src">working example</a>.</p>
<h2>Define the messages</h2><p>Inputs travel to the host. Outputs travel to players. A buzz carries a round number. Check it at runtime because anyone can modify a player page.</p>${code(client,'shared.ts')}
<h2>Open a room</h2><p>Put the host at <code>index.html</code>. Share the link printed in the browser console with players before clicking the button. Each click opens a new round. Closing the round before sending the result prevents a second winner.</p>${code(host,'host.ts')}
<h2>Join and buzz</h2><p>Serve the player page at <code>join/index.html</code>. The join link supplies the code. Players joining mid-round wait for the next opening.</p>${code(player,'player.ts')}
<h2>Build and play</h2><p>From the ConnKit repository root, run these commands in a POSIX shell. They create two small HTML pages, bundle the scripts and start the local relay.</p>
${code(`pnpm build
cd examples/buzzer
mkdir -p mini/dist/join
echo '<button>Open round</button><script type="module" src="/host.js"></script>' > mini/dist/index.html
echo '<button disabled>Wait for a round</button><script type="module" src="/player.js"></script>' > mini/dist/join/index.html
pnpm exec esbuild mini/host.ts mini/player.ts --bundle --format=esm --outdir=mini/dist
node ../../apps/local/dist/cli.js serve mini/dist`, 'Terminal')}
<p>Open the host page, then copy the join URL from its browser console into two new tabs. Click Open round on the host and Buzz on either player. The winning tab should say “You won!” and the other should say “Round over”.</p>
<p>This example assumes a healthy connection. In a live app, check send results and disable controls when the connection closes. Arrival order can differ from physical press order.</p>`);
page('sdk','SDK reference','Use the same client on both pages. The method you call determines which side of the room you control.',`
<h2>createClient&lt;Events&gt;(options)</h2>
<p>Import <code>createClient</code> from <code>@connkit/sdk</code>. Define <code>input</code> and <code>output</code> as maps from event names to JSON payload types. See the <a href="guide.html">typed example</a>.</p>
<dl><dt>appId</dt><dd>Required. Use lowercase letters, digits and hyphens. Both pages need the same ID. Separate apps can use the same room code.</dd>
<dt>endpoint</dt><dd>HTTP or HTTPS origin of the relay. Defaults to the current page’s origin.</dd>
<dt>validate</dt><dd>Optional input and output validator maps. Return the parsed value or throw to reject it. A thrown error triggers <code>onError</code> with <code>INVALID_DATA</code>. Events without validators pass through unchecked.</dd>
<dt>messages</dt><dd>Override error messages for your interface or locale.</dd></dl>
<h2>Host a room</h2>
${code(`const room = await app.host({ maxPlayers: 12 });
const url = room.joinUrl("join/");
const stop = room.onJoin(player => console.log(player.id));
room.on("buzz", (player, round, timing) => {
  console.log(player.id, round, timing.seq);
});`)}
<p><code>room.code</code> is the shareable code. <code>room.players</code> maps IDs to players. Track changes with <code>onJoin</code> and <code>onLeave</code>. Call the returned function, such as <code>stop()</code>, to unsubscribe.</p>
<p>Use <code>room.broadcast(event, data)</code> for all players or <code>player.send(event, data)</code> for one. Input timing contains a sequence number, epoch and relay receipt time. Use <code>await player.kick()</code> to remove a player or <code>room.close()</code> to end the room.</p>
<h2>Join a room</h2>
${code(`const me = await app.join(code);
me.on("open", round => console.log("Round", round));
me.onClose(error => console.log(error.message));`)}
<p>Read <code>me.id</code> for your player ID. Send inputs to the host with <code>me.send(event, data)</code>. Use <code>me.nextInputId()</code> for an action identifier and <code>me.leave()</code> to exit.</p>
<h2>Handle delivery and disconnects</h2>
<p>Sends return <code>SENT</code>, <code>BACKPRESSURE</code> or <code>DISCONNECTED</code>. A successful send means the local connection accepted the message. Use an explicit reply when your UI needs confirmation.</p>
<p>Catch rejected host and join promises. After connecting, use <code>onError</code> for individual message failures and <code>onClose</code> for a lost connection. Your own close or leave does not trigger that callback.</p>`);
page('relay','Local relay','Serve both pages and route their messages through one local process.',`
<h2>Serve your build</h2><p>Build your static files with the host at <code>dist/index.html</code> and the player at <code>dist/join/index.html</code>. From the ConnKit checkout, run the compiled CLI with the path to your output folder.</p>
${code(`pnpm build
node apps/local/dist/cli.js serve ./dist --lan --port 4000`,'Terminal')}
<p>Leave out <code>--lan</code> for laptop-only testing. When enabled, the relay is reachable by other devices on the network. Use a trusted network and keep sensitive data out of messages.</p>
<h2>Phones cannot connect</h2><ol><li>Use the printed LAN address on the phone. A localhost link points back to the phone itself.</li><li>If the laptop has several interfaces, pass <code>--address</code> with its Wi-Fi IPv4 address alongside <code>--lan</code>.</li><li>Check that the firewall allows the chosen port. Guest Wi-Fi can isolate devices. Try a shared hotspot.</li></ol>
<h2>Room code rejected</h2><p>Check that both pages use the same relay and app ID. If the host reloaded, share the new code. If a phone went to sleep, rejoin from the current link.</p>
<h2>Hosting elsewhere</h2><p>Static hosting can serve the two pages. They still need a reachable relay for room creation and WebSocket traffic. GitHub Pages serves this documentation only.</p>`);
