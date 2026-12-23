class LastListen extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    const username = this.getAttribute("data-username");

    const base = "https://api.listenbrainz.org";
    const playingNowUrl = `/1/user/${username}/playing-now`;
    const playingNowEndpoint = new URL(playingNowUrl, base);

    fetch(playingNowEndpoint)
      .then((response) => {
        if (!response.ok) {
          if (response.status === 404) {
            return response.json().then((body) => Promise.reject(body));
          }
          throw new Error(`last-listen error: ${response.status}`);
        }

        return response.json();
      })
      .then((playingNow) => {
        const notPlaying = playingNow.payload.listens.length === 0;

        if (notPlaying) {
          return Promise.reject({ notPlaying });
        }

        return playingNow;
      })
      .then(
        (playingNow) => {
          return playingNow;
        },
        (reason) => {
          if (reason.code === 404) {
            throw new Error(`last-listen error: ${reason.error}`);
          } else if (reason.notPlaying) {
            const recentListenUrl = `/1/user/${username}/listens?count=1`;
            const recentListenEndpoint = new URL(recentListenUrl, base);

            return fetch(recentListenEndpoint).then((response) => {
              if (!response.ok) {
                throw new Error(`last-listen error: ${response.status}`);
              }

              return response.json();
            });
          } else {
            throw new Error(`last-listen error: ${response.status}`);
          }
        },
      )
      .then((data) => {
        const track = data.payload.listens[0].track_metadata;
        const isPlaying = data.payload.listens[0].playing_now ?? false;
        const { track_name, artist_name, mbid_mapping } = track;

        this.render(isPlaying, track_name, artist_name, mbid_mapping);
      })
      .catch((e) => console.error(e.message));
  }

  render(isNowPlaying, trackName, artistName, mbidMapping) {
    const shadow = this.attachShadow({ mode: "open" });

    const title = document.createElement("span");
    title.textContent = isNowPlaying
      ? "♪ now playing: "
      : "♪ recently played: ";
    title.part = "span";

    shadow.appendChild(title);

    if (mbidMapping?.recording_mbid && mbidMapping?.artist_mbids) {
      const { recording_mbid, artist_mbids } = mbidMapping;

      const trackUrl = document.createElement("a");
      trackUrl.href = `https://listenbrainz.org/track/${recording_mbid}`;
      trackUrl.textContent = trackName;
      trackUrl.part = "a";

      const by = document.createElement("span");
      by.textContent = " by ";
      by.part = "span";

      const artistUrl = document.createElement("a");
      artistUrl.href = `https://listenbrainz.org/artist/${artist_mbids[0]}`;
      artistUrl.textContent = artistName;
      artistUrl.part = "a";

      shadow.appendChild(trackUrl);
      shadow.appendChild(by);
      shadow.appendChild(artistUrl);
    } else {
      const content = document.createElement("span");
      content.textContent = `${trackName} by ${artistName}`;
      content.part = "span";

      shadow.appendChild(content);
    }

    const sheet = new CSSStyleSheet();
    const style = `
      :host {
        display: block;
        visibility: hidden;
        transition: opacity 150ms ease-in-out;
        margin: auto; text-align: center;
      }

      :host(.is-visible) {
        visibility: visible; padding: 1em;
      }

      :host(.is-playing) {
        animation: marquee 20s linear infinite;
        white-space: nowrap;
      }

      :host(.is-playing:hover) {
        animation-play-state: paused;
      }

      :host::part(a) {
        text-decoration: none;
      }

      @keyframes marquee {
        0% {
          transform: translateX(100%);
        }

        100% {
          transform: translateX(-100%);
        }
      }
    `;
    sheet.replaceSync(style);
    shadow.adoptedStyleSheets = [sheet];
    this.classList.add("is-visible");

    if (isNowPlaying) {
      this.classList.add("is-playing");
    }
  }
}

customElements.define("last-listen", LastListen);
