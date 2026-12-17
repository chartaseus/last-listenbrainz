# last-listenbrainz
An HTML custom element that displays your now playing or last played track via ListenBrainz. Upon loading, the widget indicates your now playing state with marquee-style animation. When you're not currently playing any track, it is stationary and falls back to showing your most recently played track. [See this demo](https://chartaseus.github.io/last-listenbrainz).

## Usage

1. Download [lastListen.js](./lastListen.js) and put it somewhere in your website's directory.
2. Load the file in your page: add this code inside your HTML, ideally at the bottom of the page.

```html
<!-- (assuming the file is at the same directory as your html) -->

<script src="./lastListen.js"></script>
```

3. Put this code in your HTML file where you want the widget to be. Replace `USERNAME` with your ListenBrainz username.

```html
<last-listen data-username="USERNAME"></last-listen>
```

## Styling

The link part of the widget can be styled to match your page's theme by selecting `::part(a)` in your CSS, while the regular text part can be styled by selecting `::part(span)`.

```css
::part(a) { /* your styles */ }
::part(span) { /* your styles */ }
```

I also recommend adding `overflow-x: hidden;` to the element's container so that long title/artist does not mess with your page width, like so:

HTML:

```html
<div class="last-listen-container">
  <last-listen data-username="username"></last-listen>
</div>
```

CSS:

```css
.last-listen-container {
  overflow-x: hidden;
}
```

See [index.html](./index.html) for an example.
