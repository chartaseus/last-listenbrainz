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
        const { track_name, artist_name } = track;
        const trackMBID = track.mbid_mapping?.recording_mbid;
        const artistMBID = track.mbid_mapping?.artist_mbids?.[0];

        this.render(isPlaying, track_name, trackMBID, artist_name, artistMBID);
      })
      .catch((e) => console.error(e.message));
  }

  render(isNowPlaying, trackName, trackMBID, artistName, artistMBID) {
    const title = document.createElement("span");
    title.textContent = isNowPlaying
      ? "♪ now playing: "
      : "♪ recently played: ";
    title.part = "span";

    const trackUrl = document.createElement("a");
    trackUrl.href = trackMBID
      ? `https://listenbrainz.org/track/${trackMBID}`
      : "#";
    trackUrl.textContent = trackName;
    trackUrl.part = "a";

    const by = document.createElement("span");
    by.textContent = " by ";
    by.part = "span";

    const artistUrl = document.createElement("a");
    artistUrl.href = artistMBID
      ? `https://listenbrainz.org/artist/${artistMBID}`
      : "#";
    artistUrl.textContent = artistName;
    artistUrl.part = "a";

    const shadow = this.attachShadow({ mode: "open" });
    shadow.appendChild(title);
    shadow.appendChild(trackUrl);
    shadow.appendChild(by);
    shadow.appendChild(artistUrl);

    if (isNowPlaying) {
      this.classList.add("is-playing");
    }
  }
}

customElements.define("last-listen", LastListen);
