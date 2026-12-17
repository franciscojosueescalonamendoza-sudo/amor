/* Ilustraciones vectoriales (SVG): habitación, Kooki Junior, comida y avatares. */
(function(root){
'use strict';
const ear=(side)=>`<g transform="translate(${side*30},-40) scale(${-side},1)"><g class="earS"><g class="ear ear${side<0?'L':'R'}"><path d="M0 0C-22 -30 -20 -88 -4 -98C12 -100 16 -40 12 0Z" fill="#c4a1f5"/><path d="M0 -6C-12 -28 -10 -72 -3 -84C6 -84 8 -36 6 -6Z" fill="#ffc2dd"/></g></g></g>`;
const eye=x=>`<g class="eye" transform="translate(${x},-2)"><g class="eyeOpen"><circle r="11" fill="#3a2466"/><circle cx="3.5" cy="-4" r="4.2" fill="#fff"/><circle cx="-3.5" cy="3.5" r="2" fill="#fff" opacity=".8"/></g><path class="eyeHappy" d="M-11 4Q0 -11 11 4" fill="none" stroke="#3a2466" stroke-width="4" stroke-linecap="round"/><path class="eyeClosed" d="M-11 -1Q0 9 11 -1" fill="none" stroke="#3a2466" stroke-width="4" stroke-linecap="round"/><path class="eyeX" d="M-8 -8L8 8M8 -8L-8 8" stroke="#3a2466" stroke-width="4" stroke-linecap="round"/></g>`;
const BUNNY=`<g id="bunnyPos"><g id="bunnyJump"><g id="bunnyScale"><g id="bunny" class="ex-neutral">
<ellipse cx="0" cy="18" rx="68" ry="10" fill="#2a0f5a" opacity=".18"/>
<g class="tail"><circle cx="58" cy="-12" r="17" fill="#f6eeff"/></g>
<g class="feet"><ellipse cx="-32" cy="12" rx="24" ry="11" fill="#b48be6"/><ellipse cx="32" cy="12" rx="24" ry="11" fill="#b48be6"/></g>
<g class="body"><ellipse cx="0" cy="-34" rx="62" ry="56" fill="#c4a1f5"/><ellipse cx="0" cy="-26" rx="38" ry="36" fill="#ece2ff"/></g>
<g class="arm armL"><ellipse cx="-54" cy="-36" rx="12" ry="24" fill="#b48be6" transform="rotate(14 -54 -36)"/></g>
<g class="arm armR"><ellipse cx="54" cy="-36" rx="12" ry="24" fill="#b48be6" transform="rotate(-14 54 -36)"/></g>
<g class="scarf"><path d="M-46 -84Q0 -66 46 -84L42 -68Q0 -52 -42 -68Z" fill="#ff9ec7"/><path d="M26 -70l8 22 10-4-6-20z" fill="#ff7fb3"/></g>
<g transform="translate(0,-114)"><g class="head">
${ear(-1)}${ear(1)}
<ellipse rx="62" ry="54" fill="#c4a1f5"/>
<path class="tuft" d="M0 -52Q-9 -68 3 -70Q8 -60 0 -52" fill="#b48be6"/>
<g class="bandana"><path d="M-58 -22Q0 -42 58 -22L56 -10Q0 -30 -56 -10Z" fill="#6b3fc4"/><circle cx="-30" cy="-22" r="2.5" fill="#f5c76a"/><circle cx="0" cy="-27" r="2.5" fill="#f5c76a"/><circle cx="30" cy="-22" r="2.5" fill="#f5c76a"/></g>
<ellipse cx="-43" cy="16" rx="11" ry="7" fill="#ff9ec7" opacity=".55"/><ellipse cx="43" cy="16" rx="11" ry="7" fill="#ff9ec7" opacity=".55"/>
<path class="starmark" d="M-48 6l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z" fill="#f5c76a" transform="scale(.7) translate(-24 4)"/>
<ellipse cx="0" cy="17" rx="21" ry="14" fill="#ece2ff"/>
${eye(-25)}${eye(25)}
<path class="brow bl" d="M-38 -18Q-25 -24 -12 -18" fill="none" stroke="#6b4ba3" stroke-width="3.5" stroke-linecap="round"/><path class="brow br" d="M12 -18Q25 -24 38 -18" fill="none" stroke="#6b4ba3" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="0" cy="9" rx="5.5" ry="3.8" fill="#ff8fb8"/>
<g class="mouth" transform="translate(0,20)">
<path class="m-smile" d="M-11 0Q0 11 11 0" fill="none" stroke="#5b3a99" stroke-width="3" stroke-linecap="round"/>
<g class="m-open"><ellipse rx="8" ry="8" fill="#7a3f7a"/><ellipse cy="4" rx="5" ry="3" fill="#ff8fb8"/></g>
<path class="m-sad" d="M-9 6Q0 -4 9 6" fill="none" stroke="#5b3a99" stroke-width="3" stroke-linecap="round"/>
<path class="m-flat" d="M-8 2H8" stroke="#5b3a99" stroke-width="3" stroke-linecap="round"/>
<circle class="m-o" r="4.5" fill="#7a3f7a"/></g>
<path class="sweat" d="M52 -22q-7 11 0 15q7-4 0-15z" fill="#9fd8ff" stroke="#fff" stroke-width="1"/>
</g></g>
</g></g></g></g>`;
const ROOM=`<svg id="room" viewBox="0 0 400 470" role="img" aria-label="La habitación de Kooki Junior">
<defs>
<linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6eeff"/><stop offset="1" stop-color="#d9c6fb"/></linearGradient>
<linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ebd9f7"/><stop offset="1" stop-color="#c3a7e6"/></linearGradient>
<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop class="sk1" offset="0" stop-color="#9fd8ff"/><stop class="sk2" offset="1" stop-color="#eaf8ff"/></linearGradient>
<radialGradient id="gRug"><stop offset="0" stop-color="#ffd3e8"/><stop offset="1" stop-color="#e3b8ee"/></radialGradient>
<clipPath id="winClip"><rect x="238" y="44" width="118" height="124" rx="14"/></clipPath>
</defs>
<rect width="400" height="340" fill="url(#gWall)"/>
<g fill="#fff" opacity=".5"><circle cx="40" cy="40" r="2"/><circle cx="120" cy="90" r="2"/><circle cx="190" cy="40" r="2"/><circle cx="60" cy="230" r="2"/><circle cx="380" cy="230" r="2"/><circle cx="210" cy="250" r="2"/></g>
<polygon points="0,332 400,332 400,470 0,470" fill="url(#gFloor)"/><rect y="326" width="400" height="10" fill="#fff" opacity=".55"/>
<g id="win"><g clip-path="url(#winClip)"><rect x="238" y="44" width="118" height="124" fill="url(#gSky)"/>
<circle class="sun" cx="300" cy="86" r="17" fill="#ffd36b"/><circle class="moon" cx="304" cy="88" r="16" fill="#fff6d6"/><circle class="moon" cx="296" cy="84" r="13" fill="#ece2ff" opacity="0"/>
<g class="wstars" fill="#fff"><circle cx="258" cy="70" r="1.6"/><circle cx="330" cy="64" r="1.6"/><circle cx="270" cy="128" r="1.6"/><circle cx="338" cy="136" r="1.6"/><circle cx="312" cy="150" r="1.2"/></g>
<g class="cloud" fill="#fff" opacity=".9"><ellipse cx="270" cy="128" rx="20" ry="8"/><ellipse cx="286" cy="122" rx="14" ry="9"/></g></g>
<rect x="238" y="44" width="118" height="124" rx="14" fill="none" stroke="#fff" stroke-width="6"/><path d="M297 44V168M238 106H356" stroke="#fff" stroke-width="4"/>
<path d="M226 38Q250 90 236 176H222Z M368 38Q344 90 358 176H372Z" fill="#ffb8d6" opacity=".9"/></g>
<g class="dec d7" id="fairy"><path d="M10 14Q60 50 120 20T230 26T390 12" fill="none" stroke="#e7c97a" stroke-width="1.5"/>
<g class="bulbs"><circle cx="38" cy="30" r="4"/><circle cx="84" cy="38" r="4"/><circle cx="130" cy="26" r="4"/><circle cx="178" cy="26" r="4"/><circle cx="224" cy="30" r="4"/><circle cx="270" cy="18" r="4"/><circle cx="318" cy="18" r="4"/><circle cx="364" cy="14" r="4"/></g></g>
<rect x="28" y="152" width="140" height="8" rx="3" fill="#c9a5ef"/>
<g class="dec d3"><path d="M52 152v-14h26v14z" fill="#ff9ec7"/><path d="M65 138Q50 122 56 112Q66 120 65 138Q80 122 76 110Q64 120 65 138" fill="#7fd68e"/></g>
<g class="dec d5"><rect x="92" y="112" width="26" height="30" rx="3" fill="#fff" stroke="#c4a1f5" stroke-width="3"/><path d="M105 136l-7-8a4 4 0 017-4a4 4 0 017 4z" fill="#ff7fb3"/></g>
<g class="dec d9"><rect x="128" y="124" width="8" height="28" fill="#8a63d2"/><rect x="137" y="128" width="8" height="24" fill="#ff9ec7"/><rect x="146" y="120" width="8" height="32" fill="#f5c76a"/></g>
<g class="dec d11"><ellipse cx="40" cy="146" rx="9" ry="8" fill="#ffe3f0"/><circle cx="34" cy="136" r="4" fill="#ffe3f0"/><circle cx="46" cy="136" r="4" fill="#ffe3f0"/></g>
<g class="dec d13"><path d="M150 50l5 11 12 1.5-9 8 2.5 12-10.5-6-10.5 6 2.5-12-9-8 12-1.5z" fill="#f5c76a"/><path d="M150 40V22" stroke="#e7c97a"/></g>
<g class="dec d15"><rect x="170" y="64" width="46" height="62" rx="3" fill="#2d1b5e"/><path d="M178 112l14-30 14 30M180 100h24" stroke="#ff9ec7" stroke-width="3" fill="none"/><text x="193" y="76" font-size="9" fill="#f5c76a" text-anchor="middle" font-family="Caveat,cursive">REBELDE</text></g>
<path d="M60 66l6 12-12 0z" fill="#ffb8d6" opacity=".0"/>
<ellipse cx="205" cy="412" rx="160" ry="32" fill="url(#gRug)"/><ellipse cx="205" cy="412" rx="118" ry="21" fill="none" stroke="#fff" stroke-width="3" opacity=".6" stroke-dasharray="3 7"/>
<g id="bed"><rect x="14" y="356" width="168" height="26" rx="10" fill="#9b6fe0"/><rect x="14" y="338" width="12" height="52" rx="5" fill="#8456cf"/><rect x="22" y="342" width="156" height="22" rx="10" fill="#ffd9ec"/><ellipse cx="46" cy="344" rx="24" ry="9" fill="#fff"/></g>
${BUNNY}
<g id="blanket"><path d="M60 360Q112 338 176 356L178 384Q112 392 58 384Z" fill="#b58ee8"/><path d="M60 360Q112 338 176 356" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/></g>
<g id="bowl"><ellipse cx="338" cy="428" rx="40" ry="12" fill="#b88ae8"/><path d="M298 424Q338 458 378 424Z" fill="#9b6fe0"/><ellipse cx="338" cy="424" rx="36" ry="9" fill="#e8d4ff"/></g>
<g id="foodLayer"></g>
<rect id="dark" width="400" height="470" fill="#0a0626" opacity="0" pointer-events="none"/>
<g id="nightStars" fill="#fff" opacity="0" pointer-events="none"><circle cx="50" cy="40" r="1.8"/><circle cx="110" cy="80" r="1.4"/><circle cx="190" cy="30" r="2"/><circle cx="260" cy="190" r="1.4"/><circle cx="350" cy="30" r="1.8"/><circle cx="380" cy="110" r="1.4"/><circle cx="30" cy="200" r="1.6"/><circle cx="160" cy="290" r="1.4"/><circle cx="300" cy="300" r="1.8"/></g>
<g id="zzz" opacity="0" font-family="Caveat,cursive" fill="#fff" pointer-events="none"><text x="118" y="278" font-size="24">z</text><text x="136" y="256" font-size="30">Z</text><text x="158" y="228" font-size="38">Z</text></g>
</svg>`;
const SP=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="f-zanahoria" viewBox="0 0 40 40"><path d="M10 14Q6 8 12 7L34 28Q37 32 33 35Q29 38 26 34Z" fill="#ff9f43"/><path d="M12 7Q6 2 4 7Q8 12 12 7M12 7Q11 0 17 2Q18 7 12 7" fill="#6fd16f"/><path d="M18 16l5 4M22 22l5 4" stroke="#e57f1f" stroke-width="1.5"/></symbol>
<symbol id="f-lechuga" viewBox="0 0 40 40"><circle cx="20" cy="22" r="13" fill="#8fdc7a"/><circle cx="13" cy="17" r="9" fill="#a7e88f"/><circle cx="27" cy="17" r="9" fill="#9fe289"/><path d="M20 34V16M14 30Q17 22 14 16M26 30Q23 22 26 16" stroke="#6bbf59" stroke-width="1.5" fill="none"/></symbol>
<symbol id="f-fresa" viewBox="0 0 40 40"><path d="M20 36Q4 24 6 14Q8 7 16 9Q20 11 20 11Q20 11 24 9Q32 7 34 14Q36 24 20 36Z" fill="#ff5e7e"/><path d="M12 6L20 12L28 6L24 14L16 14Z" fill="#6fd16f"/><g fill="#fff4b0"><circle cx="14" cy="20" r="1.2"/><circle cx="22" cy="18" r="1.2"/><circle cx="26" cy="25" r="1.2"/><circle cx="18" cy="27" r="1.2"/></g></symbol>
<symbol id="f-manzana" viewBox="0 0 40 40"><circle cx="14" cy="24" r="11" fill="#ff6b6b"/><circle cx="26" cy="24" r="11" fill="#ff6b6b"/><path d="M20 12V6" stroke="#8a5a2b" stroke-width="2"/><path d="M21 9Q28 3 33 8Q26 13 21 9" fill="#6fd16f"/></symbol>
<symbol id="f-heno" viewBox="0 0 40 40"><path d="M8 34Q12 20 6 8M14 34Q16 20 15 6M20 34Q20 18 24 5M26 34Q26 20 33 8M32 34Q32 24 36 14" fill="none" stroke="#e8c25a" stroke-width="3" stroke-linecap="round"/><path d="M6 30H34" stroke="#ff9ec7" stroke-width="3"/></symbol>
<symbol id="f-especial" viewBox="0 0 40 40"><path d="M20 3l5 11 12 1.5-9 8 2.5 12-10.5-6-10.5 6 2.5-12-9-8 12-1.5z" fill="#f5c76a"/><circle cx="16" cy="19" r="2" fill="#ff7fb3"/><circle cx="24" cy="19" r="2" fill="#ff7fb3"/><circle cx="20" cy="26" r="2" fill="#ff7fb3"/></symbol>
</defs></svg>`;
const AV={copito:`<svg viewBox="0 0 64 64"><rect width="64" height="64" fill="#ffd9ec"/><g fill="#fff" stroke="#f3c5de" stroke-width="2"><circle cx="20" cy="36" r="11"/><circle cx="32" cy="28" r="14"/><circle cx="45" cy="36" r="11"/></g><rect x="14" y="36" width="36" height="10" fill="#fff"/><circle cx="26" cy="36" r="2.3" fill="#4a2f7a"/><circle cx="38" cy="36" r="2.3" fill="#4a2f7a"/><path d="M28 41q4 4 8 0" fill="none" stroke="#4a2f7a" stroke-width="2" stroke-linecap="round"/><circle cx="22" cy="41" r="3" fill="#ff9ec7" opacity=".6"/><circle cx="42" cy="41" r="3" fill="#ff9ec7" opacity=".6"/></svg>`,
 kooki:`<svg viewBox="0 0 64 64"><rect width="64" height="64" fill="#e9defd"/><ellipse cx="22" cy="14" rx="6" ry="13" fill="#c4a1f5"/><ellipse cx="42" cy="14" rx="6" ry="13" fill="#c4a1f5"/><circle cx="32" cy="38" r="21" fill="#c4a1f5"/><circle cx="25" cy="36" r="2.6" fill="#3a2466"/><circle cx="39" cy="36" r="2.6" fill="#3a2466"/><path d="M28 43q4 4 8 0" fill="none" stroke="#3a2466" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="42" r="3" fill="#ff9ec7" opacity=".6"/><circle cx="44" cy="42" r="3" fill="#ff9ec7" opacity=".6"/><path d="M46 20l8-4v10z M46 20l-8-4v10z" fill="#ff7fb3"/></svg>`};
root.Art={ROOM,SP,AV,BUNNY_MINI:AV.kooki};
})(window);
