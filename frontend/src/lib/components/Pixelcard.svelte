<script lang="ts">
    let { title, children, class: className = '' } = $props();
</script>

<div class="pixel-card {className}">
    {#if title}
        <div class="card-header">
            <h2>{title}</h2>
            <div class="line"></div>
        </div>
    {/if}
    <div class="card-content grow-content">
        {@render children()}
    </div>
</div>

<style>
    .pixel-card {
        background: rgba(255, 255, 255, 0.3);
        border: 4px solid #000;
        box-shadow: 4px 4px 0px #000;
        padding: 1rem;
        position: relative;
        image-rendering: pixelated;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        /* Ensure the card itself accepts height properties from parents */
        box-sizing: border-box; 
    }

    /* FIX: This ensures the content area takes up all remaining vertical space */
    .grow-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-height: 0; /* Critical for scrolling/flex calculations */
    }

    /* Dark mode support */
    :global(.dark) .pixel-card {
        background: rgba(20, 20, 40, 0.9);
        border-color: #fff;
        box-shadow: 4px 4px 0px #fff;
        color: #fff;
    }

    .card-header h2 {
        font-family: 'PfStardust30', sans-serif;
        margin: 0;
        font-size: 1.5rem;
        text-transform: uppercase;
        letter-spacing: 1px;
    }

    .line {
        height: 2px;
        background: #000;
        margin-top: 4px;
        width: 100%;
    }
    
    :global(.dark) .line { background: #fff; }
</style>