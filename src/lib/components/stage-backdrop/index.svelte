<script lang="ts">
  import Sparkle from "#lib/components/sparkle/index.svelte";

  // Where the little stage glints sit (percent of the viewport) and how they twinkle.
  const glints = [
    { x: 8, y: 16, size: 1.1, delay: 0, tone: "pink" },
    { x: 19, y: 62, size: 0.7, delay: 1.4, tone: "blue" },
    { x: 31, y: 9, size: 0.6, delay: 2.6, tone: "white" },
    { x: 44, y: 84, size: 0.9, delay: 0.8, tone: "lilac" },
    { x: 63, y: 13, size: 0.8, delay: 3.1, tone: "blue" },
    { x: 76, y: 71, size: 1.2, delay: 1.9, tone: "pink" },
    { x: 88, y: 27, size: 0.7, delay: 0.4, tone: "white" },
    { x: 93, y: 88, size: 0.6, delay: 2.2, tone: "lilac" },
    { x: 55, y: 44, size: 0.5, delay: 3.6, tone: "white" },
    { x: 4, y: 90, size: 0.8, delay: 2.9, tone: "blue" }
  ] as const;
</script>

<!-- Decorative stage: spotlights, drifting light and glints. No content. -->
<div class="stage" aria-hidden="true">
  <div class="beam beam-left"></div>
  <div class="beam beam-centre"></div>
  <div class="beam beam-right"></div>

  <div class="orb orb-blue"></div>
  <div class="orb orb-pink"></div>
  <div class="orb orb-lilac"></div>

  {#each glints as glint, index (index)}
    <span
      class={["glint", `glint-${glint.tone}`]}
      style={`left:${glint.x}%;top:${glint.y}%;--size:${glint.size}rem;--delay:${glint.delay}s`}
    >
      <Sparkle class="size-full" />
    </span>
  {/each}

  <div class="floor"></div>
</div>

<style>
  .stage {
    position: fixed;
    inset: 0;
    z-index: -1;
    overflow: hidden;
    pointer-events: none;
    contain: strict;
  }

  /* Spotlights: soft cones hung from above the top edge. */
  .beam {
    position: absolute;
    top: -12vh;
    width: 46vmax;
    height: 120vh;
    transform-origin: 50% 0;
    clip-path: polygon(46% 0, 54% 0, 100% 100%, 0 100%);
    background-image: linear-gradient(180deg, transparent 0%, var(--beam) 14%, transparent 78%);
    filter: blur(14px);
    opacity: var(--beam-opacity);
  }
  .beam-left {
    --beam: rgb(255 255 255 / 0.95);
    left: -8vmax;
    rotate: -24deg;
  }
  .beam-centre {
    --beam: rgb(255 255 255 / 0.85);
    left: calc(50% - 23vmax);
    rotate: 2deg;
  }
  .beam-right {
    --beam: rgb(255 255 255 / 0.95);
    right: -8vmax;
    rotate: 24deg;
  }
  .stage {
    --beam-opacity: 0.55;
    --orb-opacity: 0.3;
    --floor: rgb(255 143 199 / 0.28);
  }
  :global(.dark) .stage {
    --beam-opacity: 0.12;
    --orb-opacity: 0.18;
    --floor: rgb(184 156 255 / 0.2);
  }
  :global(.dark) .beam-left {
    --beam: #ff8fc7;
  }
  :global(.dark) .beam-centre {
    --beam: #b89cff;
  }
  :global(.dark) .beam-right {
    --beam: #7cc4ff;
  }

  /* Big blurred washes of colour that drift like coloured stage light. */
  .orb {
    position: absolute;
    border-radius: 9999px;
    filter: blur(60px);
    opacity: var(--orb-opacity);
  }
  .orb-blue {
    top: -14vmax;
    left: -12vmax;
    width: 46vmax;
    height: 46vmax;
    background-color: #7cc4ff;
  }
  .orb-pink {
    right: -14vmax;
    bottom: -16vmax;
    width: 50vmax;
    height: 50vmax;
    background-color: #ff8fc7;
  }
  .orb-lilac {
    top: 34%;
    right: 8%;
    width: 30vmax;
    height: 30vmax;
    background-color: #b89cff;
    opacity: calc(var(--orb-opacity) * 0.7);
  }

  .glint {
    position: absolute;
    display: block;
    width: var(--size);
    height: var(--size);
    color: var(--sparkle);
    filter: drop-shadow(0 0 6px var(--sparkle-glow));
    opacity: 0.85;
  }
  .glint-pink {
    color: color-mix(in srgb, var(--idol-pink) 70%, white);
  }
  .glint-blue {
    color: color-mix(in srgb, var(--idol-blue) 70%, white);
  }
  .glint-lilac {
    color: color-mix(in srgb, var(--idol-lilac) 70%, white);
  }

  /* Glow along the bottom edge, like the lip of a stage. */
  .floor {
    position: absolute;
    inset: auto -10% -22vh -10%;
    height: 44vh;
    border-radius: 50%;
    background-image: radial-gradient(closest-side, var(--floor), transparent);
  }

  @media (prefers-reduced-motion: no-preference) {
    .beam-left {
      animation: sway-left 11s ease-in-out infinite alternate;
    }
    .beam-centre {
      animation: sway-centre 13s ease-in-out infinite alternate;
    }
    .beam-right {
      animation: sway-right 12s ease-in-out infinite alternate;
    }
    .orb-blue {
      animation: drift 22s ease-in-out infinite alternate;
    }
    .orb-pink {
      animation: drift 26s ease-in-out infinite alternate-reverse;
    }
    .orb-lilac {
      animation: drift 19s ease-in-out -6s infinite alternate;
    }
    .glint {
      animation: twinkle 4.2s ease-in-out var(--delay) infinite;
    }
  }

  @keyframes sway-left {
    from {
      rotate: -28deg;
    }
    to {
      rotate: -18deg;
    }
  }
  @keyframes sway-centre {
    from {
      rotate: -5deg;
    }
    to {
      rotate: 6deg;
    }
  }
  @keyframes sway-right {
    from {
      rotate: 18deg;
    }
    to {
      rotate: 28deg;
    }
  }
  @keyframes drift {
    from {
      translate: 0 0;
      scale: 1;
    }
    to {
      translate: 4vmax 3vmax;
      scale: 1.12;
    }
  }
  @keyframes twinkle {
    0%,
    100% {
      opacity: 0.25;
      scale: 0.7;
      rotate: 0deg;
    }
    50% {
      opacity: 1;
      scale: 1.15;
      rotate: 20deg;
    }
  }
</style>
