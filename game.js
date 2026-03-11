// Balaam's Journey - An Interactive Narrative Game
// Based on Numbers 22-24

const canvas = document.getElementById('scene-canvas');
const ctx = canvas.getContext('2d');
const titleEl = document.getElementById('scene-title');
const textEl = document.getElementById('scene-text');
const choicesEl = document.getElementById('choices-panel');
const faithEl = document.getElementById('faith-value');
const chapterEl = document.getElementById('chapter-value');

let faith = 5;
let chapter = 1;
let animFrame = 0;
let currentScene = null;
let animationId = null;

// ── Scene Renderer ──

const renderers = {
    moabPlains(frame) {
        // Night sky
        const skyGrad = ctx.createLinearGradient(0, 0, 0, 200);
        skyGrad.addColorStop(0, '#0a0a2a');
        skyGrad.addColorStop(1, '#1a1040');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, 800, 200);

        // Stars
        const seed = 42;
        for (let i = 0; i < 60; i++) {
            const x = ((seed * (i + 1) * 7) % 800);
            const y = ((seed * (i + 1) * 3) % 180);
            const twinkle = Math.sin(frame * 0.03 + i) * 0.3 + 0.7;
            ctx.fillStyle = `rgba(255, 255, 220, ${twinkle * 0.8})`;
            ctx.beginPath();
            ctx.arc(x, y, 1 + (i % 3 === 0 ? 1 : 0), 0, Math.PI * 2);
            ctx.fill();
        }

        // Moon
        ctx.fillStyle = '#fffde8';
        ctx.beginPath();
        ctx.arc(650, 60, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0a0a2a';
        ctx.beginPath();
        ctx.arc(640, 55, 28, 0, Math.PI * 2);
        ctx.fill();

        // Desert ground
        const groundGrad = ctx.createLinearGradient(0, 200, 0, 350);
        groundGrad.addColorStop(0, '#3d2b1a');
        groundGrad.addColorStop(1, '#2a1c0e');
        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, 200, 800, 150);

        // Dunes
        ctx.fillStyle = '#4a3520';
        ctx.beginPath();
        ctx.moveTo(0, 220);
        ctx.quadraticCurveTo(200, 190, 400, 210);
        ctx.quadraticCurveTo(600, 230, 800, 200);
        ctx.lineTo(800, 350);
        ctx.lineTo(0, 350);
        ctx.fill();

        // Distant Israelite camp (many small fires)
        for (let i = 0; i < 12; i++) {
            const fx = 100 + i * 55;
            const fy = 195 + Math.sin(i * 2) * 5;
            const flicker = Math.sin(frame * 0.1 + i * 1.5) * 2;
            ctx.fillStyle = `rgba(255, 150, 50, ${0.5 + Math.sin(frame * 0.08 + i) * 0.2})`;
            ctx.beginPath();
            ctx.arc(fx, fy + flicker, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(255, 200, 100, 0.15)`;
            ctx.beginPath();
            ctx.arc(fx, fy, 12, 0, Math.PI * 2);
            ctx.fill();
        }

        // Balak's messenger figure (right side)
        drawFigure(ctx, 620, 250, '#8b0000', '#d4a853', frame);

        // Balaam figure (center)
        drawFigure(ctx, 400, 260, '#2a1545', '#e8d5b7', frame);
    },

    donkeyPath(frame) {
        // Dawn sky
        const skyGrad = ctx.createLinearGradient(0, 0, 0, 200);
        skyGrad.addColorStop(0, '#1a1040');
        skyGrad.addColorStop(0.6, '#4a2060');
        skyGrad.addColorStop(1, '#c46030');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, 800, 220);

        // Sun rising
        ctx.fillStyle = '#ff8844';
        ctx.beginPath();
        ctx.arc(700, 200, 40, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffaa55';
        ctx.beginPath();
        ctx.arc(700, 200, 30, 0, Math.PI * 2);
        ctx.fill();

        // Path through hills
        ctx.fillStyle = '#5a4a30';
        ctx.beginPath();
        ctx.moveTo(0, 250);
        ctx.quadraticCurveTo(150, 180, 300, 220);
        ctx.quadraticCurveTo(500, 260, 800, 200);
        ctx.lineTo(800, 350);
        ctx.lineTo(0, 350);
        ctx.fill();

        // Path
        ctx.fillStyle = '#7a6a50';
        ctx.beginPath();
        ctx.moveTo(0, 280);
        ctx.quadraticCurveTo(200, 260, 400, 270);
        ctx.quadraticCurveTo(600, 280, 800, 260);
        ctx.lineTo(800, 290);
        ctx.quadraticCurveTo(600, 310, 400, 300);
        ctx.quadraticCurveTo(200, 290, 0, 310);
        ctx.fill();

        // Vineyard walls
        for (let i = 0; i < 6; i++) {
            ctx.fillStyle = '#6a5a4a';
            ctx.fillRect(250 + i * 15, 220 - i * 3, 8, 50 + i * 3);
        }
        for (let i = 0; i < 6; i++) {
            ctx.fillStyle = '#6a5a4a';
            ctx.fillRect(500 + i * 15, 225 - i * 2, 8, 45 + i * 2);
        }

        // Donkey
        drawDonkey(ctx, 350, 255, frame);

        // Balaam on donkey
        drawRider(ctx, 350, 230, '#2a1545', frame);

        // Angel (glowing, semi-transparent)
        const angelAlpha = 0.5 + Math.sin(frame * 0.05) * 0.3;
        drawAngel(ctx, 520, 210, frame, angelAlpha);
    },

    donkeySpeaks(frame) {
        // Morning sky
        const skyGrad = ctx.createLinearGradient(0, 0, 0, 180);
        skyGrad.addColorStop(0, '#3a5a8a');
        skyGrad.addColorStop(1, '#7a9aba');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, 800, 180);

        // Clouds
        for (let i = 0; i < 4; i++) {
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            const cx = (100 + i * 200 + frame * 0.2) % 900 - 50;
            drawCloud(ctx, cx, 40 + i * 25, 40 + i * 10);
        }

        // Narrow path with walls
        ctx.fillStyle = '#6a5a3a';
        ctx.fillRect(0, 180, 800, 170);

        // Stone walls on both sides
        ctx.fillStyle = '#8a7a6a';
        for (let i = 0; i < 20; i++) {
            ctx.fillRect(200 + (i % 3) * 3, 180 + i * 8, 40, 9);
            ctx.fillRect(550 + (i % 3) * 3, 180 + i * 8, 40, 9);
        }

        // Donkey (lying down / pressed against wall)
        drawDonkeyLying(ctx, 380, 280, frame);

        // Balaam standing angry
        drawFigure(ctx, 320, 260, '#2a1545', '#e8d5b7', frame);

        // Staff raised
        ctx.strokeStyle = '#8a6a3a';
        ctx.lineWidth = 3;
        const staffAngle = Math.sin(frame * 0.08) * 0.3;
        ctx.save();
        ctx.translate(330, 250);
        ctx.rotate(-0.5 + staffAngle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -45);
        ctx.stroke();
        ctx.restore();

        // Speech bubble from donkey
        const bubbleAlpha = Math.min(1, (frame % 200) / 30);
        ctx.fillStyle = `rgba(255, 255, 255, ${bubbleAlpha * 0.9})`;
        roundRect(ctx, 420, 220, 180, 50, 10);
        ctx.fill();
        ctx.fillStyle = `rgba(40, 20, 10, ${bubbleAlpha})`;
        ctx.font = '13px Georgia';
        ctx.fillText('"What have I done', 430, 240);
        ctx.fillText('to you?"', 430, 258);

        // Bubble pointer
        ctx.fillStyle = `rgba(255, 255, 255, ${bubbleAlpha * 0.9})`;
        ctx.beginPath();
        ctx.moveTo(430, 270);
        ctx.lineTo(410, 285);
        ctx.lineTo(445, 270);
        ctx.fill();
    },

    angelRevealed(frame) {
        // Bright sky
        const skyGrad = ctx.createLinearGradient(0, 0, 0, 200);
        skyGrad.addColorStop(0, '#4a6aaa');
        skyGrad.addColorStop(1, '#aac4e4');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, 800, 200);

        // Ground
        ctx.fillStyle = '#6a5a3a';
        ctx.fillRect(0, 200, 800, 150);

        // Angel - fully visible and bright
        drawAngel(ctx, 500, 170, frame, 1.0);

        // Sword of fire
        ctx.save();
        ctx.translate(540, 150);
        const swordGlow = Math.sin(frame * 0.1) * 0.2 + 0.8;
        ctx.strokeStyle = `rgba(255, 200, 50, ${swordGlow})`;
        ctx.lineWidth = 4;
        ctx.shadowColor = '#ff8800';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(30, -50);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.restore();

        // Balaam prostrate
        ctx.fillStyle = '#2a1545';
        ctx.beginPath();
        ctx.ellipse(300, 290, 30, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e8d5b7';
        ctx.beginPath();
        ctx.arc(325, 285, 8, 0, Math.PI * 2);
        ctx.fill();

        // Donkey nearby
        drawDonkeyLying(ctx, 180, 270, frame);

        // Light rays from angel
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 + frame * 0.01;
            const rayLen = 80 + Math.sin(frame * 0.05 + i) * 20;
            ctx.strokeStyle = `rgba(255, 230, 150, ${0.15 + Math.sin(frame * 0.03 + i) * 0.1})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(500, 170);
            ctx.lineTo(500 + Math.cos(angle) * rayLen, 170 + Math.sin(angle) * rayLen);
            ctx.stroke();
        }
    },

    blessingHill(frame) {
        // Clear day sky
        const skyGrad = ctx.createLinearGradient(0, 0, 0, 180);
        skyGrad.addColorStop(0, '#2a4a7a');
        skyGrad.addColorStop(1, '#6a9aca');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, 800, 180);

        // Hilltop
        ctx.fillStyle = '#4a6a30';
        ctx.beginPath();
        ctx.moveTo(0, 280);
        ctx.quadraticCurveTo(200, 180, 400, 200);
        ctx.quadraticCurveTo(600, 220, 800, 280);
        ctx.lineTo(800, 350);
        ctx.lineTo(0, 350);
        ctx.fill();

        // Altar stones
        for (let a = 0; a < 7; a++) {
            const ax = 150 + a * 80;
            ctx.fillStyle = '#8a7a6a';
            ctx.fillRect(ax, 220 + Math.sin(a) * 15, 25, 20);
            ctx.fillRect(ax + 3, 210 + Math.sin(a) * 15, 19, 12);
            // Fire on altar
            const flicker = Math.sin(frame * 0.1 + a * 2) * 3;
            ctx.fillStyle = `rgba(255, 140, 30, ${0.7 + Math.sin(frame * 0.08 + a) * 0.3})`;
            ctx.beginPath();
            ctx.moveTo(ax + 5, 210 + Math.sin(a) * 15 + flicker);
            ctx.lineTo(ax + 12, 195 + Math.sin(a) * 15 + flicker);
            ctx.lineTo(ax + 20, 210 + Math.sin(a) * 15 + flicker);
            ctx.fill();
        }

        // Israel camp in valley below
        ctx.fillStyle = '#3a5a20';
        ctx.fillRect(0, 300, 800, 50);
        for (let t = 0; t < 15; t++) {
            ctx.fillStyle = '#d4c4a4';
            const tx = 50 + t * 50;
            ctx.beginPath();
            ctx.moveTo(tx, 310);
            ctx.lineTo(tx + 10, 295);
            ctx.lineTo(tx + 20, 310);
            ctx.fill();
        }

        // Balaam standing with arms raised
        drawProphet(ctx, 400, 190, frame);

        // Balak standing angry nearby
        drawFigure(ctx, 550, 210, '#8b0000', '#d4a853', frame);

        // Blessing words floating up
        ctx.font = '14px Georgia';
        const words = ['How', 'lovely', 'are', 'your', 'tents,', 'O', 'Jacob!'];
        for (let w = 0; w < words.length; w++) {
            const wy = 170 - w * 18 - (frame * 0.3 % 50);
            const alpha = Math.max(0, Math.min(1, (200 - wy) / 100));
            ctx.fillStyle = `rgba(255, 230, 150, ${alpha * 0.8})`;
            ctx.fillText(words[w], 350 + Math.sin(frame * 0.02 + w) * 20, wy);
        }
    },

    starProphecy(frame) {
        // Deep night sky
        ctx.fillStyle = '#050515';
        ctx.fillRect(0, 0, 800, 350);

        // Many stars
        for (let i = 0; i < 100; i++) {
            const x = ((73 * (i + 1) * 11) % 800);
            const y = ((73 * (i + 1) * 7) % 300);
            const twinkle = Math.sin(frame * 0.04 + i * 0.7) * 0.4 + 0.6;
            ctx.fillStyle = `rgba(200, 220, 255, ${twinkle * 0.6})`;
            ctx.beginPath();
            ctx.arc(x, y, 1, 0, Math.PI * 2);
            ctx.fill();
        }

        // The Star - bright and growing
        const starPulse = Math.sin(frame * 0.03) * 0.3 + 1;
        const starSize = 8 * starPulse;

        // Star glow
        const glowGrad = ctx.createRadialGradient(400, 100, 0, 400, 100, 80 * starPulse);
        glowGrad.addColorStop(0, 'rgba(255, 255, 200, 0.4)');
        glowGrad.addColorStop(0.5, 'rgba(255, 220, 100, 0.1)');
        glowGrad.addColorStop(1, 'rgba(255, 200, 50, 0)');
        ctx.fillStyle = glowGrad;
        ctx.fillRect(300, 20, 200, 180);

        // Star points
        drawStar(ctx, 400, 100, starSize, frame);

        // Ground silhouette
        ctx.fillStyle = '#0a0a15';
        ctx.beginPath();
        ctx.moveTo(0, 300);
        ctx.quadraticCurveTo(200, 270, 400, 280);
        ctx.quadraticCurveTo(600, 290, 800, 270);
        ctx.lineTo(800, 350);
        ctx.lineTo(0, 350);
        ctx.fill();

        // Balaam silhouette looking up
        ctx.fillStyle = '#0a0a20';
        drawFigureSilhouette(ctx, 400, 270, frame);

        // Prophecy text
        ctx.font = 'italic 16px Georgia';
        const prophecy = '"A star shall come out of Jacob..."';
        const textAlpha = 0.5 + Math.sin(frame * 0.025) * 0.3;
        ctx.fillStyle = `rgba(255, 230, 150, ${textAlpha})`;
        ctx.textAlign = 'center';
        ctx.fillText(prophecy, 400, 330);
        ctx.textAlign = 'left';
    },

    ending(frame) {
        // Warm sunset
        const skyGrad = ctx.createLinearGradient(0, 0, 0, 250);
        skyGrad.addColorStop(0, '#1a2a5a');
        skyGrad.addColorStop(0.4, '#6a3a5a');
        skyGrad.addColorStop(0.7, '#ca6a30');
        skyGrad.addColorStop(1, '#eaa040');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, 800, 250);

        // Sun setting
        ctx.fillStyle = '#ffcc44';
        ctx.beginPath();
        ctx.arc(400, 240, 50, 0, Math.PI * 2);
        ctx.fill();

        // Ground
        ctx.fillStyle = '#3a2a15';
        ctx.beginPath();
        ctx.moveTo(0, 240);
        ctx.quadraticCurveTo(400, 220, 800, 240);
        ctx.lineTo(800, 350);
        ctx.lineTo(0, 350);
        ctx.fill();

        // Balaam walking away into sunset
        const walkOffset = Math.sin(frame * 0.06) * 2;
        drawFigureSilhouette(ctx, 400, 230 + walkOffset, frame);

        // Path into distance
        ctx.strokeStyle = '#5a4a30';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(300, 340);
        ctx.quadraticCurveTo(380, 260, 400, 240);
        ctx.stroke();

        // Particles of light
        for (let i = 0; i < 20; i++) {
            const px = 300 + ((frame * 0.5 + i * 40) % 200);
            const py = 200 + Math.sin(frame * 0.03 + i) * 30;
            const alpha = Math.sin(frame * 0.04 + i * 0.8) * 0.3 + 0.3;
            ctx.fillStyle = `rgba(255, 220, 150, ${alpha})`;
            ctx.beginPath();
            ctx.arc(px, py, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
};

// ── Drawing Helpers ──

function drawFigure(ctx, x, y, robeColor, headColor, frame) {
    const sway = Math.sin(frame * 0.04) * 1;
    // Robe
    ctx.fillStyle = robeColor;
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.lineTo(x + 10, y);
    ctx.lineTo(x + 14, y + 35);
    ctx.lineTo(x - 14, y + 35);
    ctx.fill();
    // Head
    ctx.fillStyle = headColor;
    ctx.beginPath();
    ctx.arc(x + sway, y - 8, 8, 0, Math.PI * 2);
    ctx.fill();
}

function drawProphet(ctx, x, y, frame) {
    const sway = Math.sin(frame * 0.03) * 2;
    // Robe
    ctx.fillStyle = '#2a1545';
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 5);
    ctx.lineTo(x + 12, y + 5);
    ctx.lineTo(x + 16, y + 40);
    ctx.lineTo(x - 16, y + 40);
    ctx.fill();
    // Arms raised
    ctx.strokeStyle = '#2a1545';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 10);
    ctx.lineTo(x - 20 + sway, y - 15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 10);
    ctx.lineTo(x + 20 + sway, y - 15);
    ctx.stroke();
    // Head
    ctx.fillStyle = '#e8d5b7';
    ctx.beginPath();
    ctx.arc(x, y - 5, 9, 0, Math.PI * 2);
    ctx.fill();
    // Beard
    ctx.fillStyle = '#8a7a6a';
    ctx.beginPath();
    ctx.moveTo(x - 5, y);
    ctx.lineTo(x, y + 8);
    ctx.lineTo(x + 5, y);
    ctx.fill();
}

function drawDonkey(ctx, x, y, frame) {
    const bob = Math.sin(frame * 0.06) * 2;
    // Body
    ctx.fillStyle = '#7a6a5a';
    ctx.beginPath();
    ctx.ellipse(x, y + bob, 25, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs
    ctx.strokeStyle = '#6a5a4a';
    ctx.lineWidth = 3;
    const legMove = Math.sin(frame * 0.06) * 3;
    ctx.beginPath(); ctx.moveTo(x - 15, y + 12); ctx.lineTo(x - 15 + legMove, y + 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 8, y + 12); ctx.lineTo(x - 8 - legMove, y + 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 8, y + 12); ctx.lineTo(x + 8 + legMove, y + 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 15, y + 12); ctx.lineTo(x + 15 - legMove, y + 30); ctx.stroke();
    // Head
    ctx.fillStyle = '#8a7a6a';
    ctx.beginPath();
    ctx.ellipse(x + 30, y - 5 + bob, 10, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Ears
    ctx.fillStyle = '#8a7a6a';
    ctx.beginPath();
    ctx.moveTo(x + 28, y - 12 + bob);
    ctx.lineTo(x + 25, y - 25 + bob);
    ctx.lineTo(x + 31, y - 13 + bob);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 33, y - 12 + bob);
    ctx.lineTo(x + 36, y - 25 + bob);
    ctx.lineTo(x + 38, y - 13 + bob);
    ctx.fill();
    // Eye
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(x + 35, y - 6 + bob, 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawRider(ctx, x, y, color, frame) {
    const bob = Math.sin(frame * 0.06) * 2;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 8, y + bob);
    ctx.lineTo(x + 8, y + bob);
    ctx.lineTo(x + 10, y + 20 + bob);
    ctx.lineTo(x - 10, y + 20 + bob);
    ctx.fill();
    ctx.fillStyle = '#e8d5b7';
    ctx.beginPath();
    ctx.arc(x, y - 8 + bob, 7, 0, Math.PI * 2);
    ctx.fill();
}

function drawDonkeyLying(ctx, x, y, frame) {
    const breathe = Math.sin(frame * 0.04) * 1;
    ctx.fillStyle = '#7a6a5a';
    ctx.beginPath();
    ctx.ellipse(x, y + breathe, 28, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head resting
    ctx.fillStyle = '#8a7a6a';
    ctx.beginPath();
    ctx.ellipse(x + 25, y - 3 + breathe, 9, 7, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Ear
    ctx.beginPath();
    ctx.moveTo(x + 28, y - 9 + breathe);
    ctx.lineTo(x + 25, y - 20 + breathe);
    ctx.lineTo(x + 31, y - 10 + breathe);
    ctx.fill();
    // Eye
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(x + 30, y - 4 + breathe, 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawAngel(ctx, x, y, frame, alpha) {
    // Glow
    const glowGrad = ctx.createRadialGradient(x, y, 0, x, y, 60);
    glowGrad.addColorStop(0, `rgba(255, 255, 220, ${alpha * 0.4})`);
    glowGrad.addColorStop(1, `rgba(255, 255, 200, 0)`);
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(x, y, 60, 0, Math.PI * 2);
    ctx.fill();

    // Wings
    const wingSpread = Math.sin(frame * 0.04) * 5;
    ctx.fillStyle = `rgba(255, 255, 240, ${alpha * 0.6})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 30 - wingSpread, y - 30, x - 40 - wingSpread, y + 10);
    ctx.quadraticCurveTo(x - 20, y + 5, x, y);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 30 + wingSpread, y - 30, x + 40 + wingSpread, y + 10);
    ctx.quadraticCurveTo(x + 20, y + 5, x, y);
    ctx.fill();

    // Body
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x + 8, y);
    ctx.lineTo(x + 10, y + 35);
    ctx.lineTo(x - 10, y + 35);
    ctx.fill();

    // Head
    ctx.fillStyle = `rgba(255, 255, 240, ${alpha * 0.9})`;
    ctx.beginPath();
    ctx.arc(x, y - 8, 8, 0, Math.PI * 2);
    ctx.fill();
}

function drawStar(ctx, x, y, size, frame) {
    const rot = frame * 0.005;
    ctx.fillStyle = '#ffffcc';
    ctx.shadowColor = '#ffdd88';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
        const angle = rot + (i / 8) * Math.PI * 2;
        const r = i % 2 === 0 ? size : size * 0.4;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
}

function drawFigureSilhouette(ctx, x, y, frame) {
    const sway = Math.sin(frame * 0.03) * 1;
    ctx.fillStyle = '#0a0a15';
    // Body
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.lineTo(x + 10, y);
    ctx.lineTo(x + 14, y + 35);
    ctx.lineTo(x - 14, y + 35);
    ctx.fill();
    // Head
    ctx.beginPath();
    ctx.arc(x + sway, y - 8, 8, 0, Math.PI * 2);
    ctx.fill();
}

function drawCloud(ctx, x, y, size) {
    ctx.beginPath();
    ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
    ctx.arc(x + size * 0.4, y - size * 0.1, size * 0.4, 0, Math.PI * 2);
    ctx.arc(x + size * 0.7, y, size * 0.35, 0, Math.PI * 2);
    ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

// ── Story Data ──

const scenes = {
    intro: {
        title: "The Plains of Moab",
        text: "You are Balaam, son of Beor, a renowned seer from Pethor by the Euphrates. Messengers from Balak, king of Moab, have arrived at your door. They bring silver, gold, and a desperate plea: the Israelites have emerged from Egypt in vast numbers, and Balak wants you to curse them.",
        renderer: 'moabPlains',
        chapter: 1,
        choices: [
            { text: "Welcome the messengers and hear their full offer", next: 'hearOffer', faith: 0 },
            { text: "Seek God's counsel before responding", next: 'seekGod1', faith: 1 },
            { text: "Refuse immediately \u2014 you sense divine protection on Israel", next: 'refuseFirst', faith: 2 }
        ]
    },

    hearOffer: {
        title: "A Tempting Offer",
        text: "The messengers spread before you treasures of silver and gold. 'Balak son of Zippor says: Let nothing hinder you from coming to me, for I will reward you handsomely and do whatever you say. Come, curse this people for me.' The wealth glitters in the lamplight.",
        renderer: 'moabPlains',
        chapter: 1,
        choices: [
            { text: "Accept eagerly \u2014 the reward is too great to refuse", next: 'acceptEager', faith: -2 },
            { text: "Tell them to stay the night while you consult the Lord", next: 'seekGod1', faith: 0 },
            { text: "\"Even if Balak gave me his palace full of silver and gold, I could not go beyond the word of the Lord my God\"", next: 'seekGod1', faith: 1 }
        ]
    },

    refuseFirst: {
        title: "A Firm Refusal",
        text: "You send the messengers away, saying you cannot curse what God has blessed. But Balak is not discouraged. More distinguished princes arrive with even greater promises of honor and riches. The pressure mounts.",
        renderer: 'moabPlains',
        chapter: 1,
        choices: [
            { text: "Refuse again firmly", next: 'seekGod1', faith: 2 },
            { text: "This time, consult God about going with them", next: 'seekGod1', faith: 0 }
        ]
    },

    seekGod1: {
        title: "The Word of the Lord",
        text: "That night, God comes to you: 'If the men have come to call you, rise and go with them; but only do what I tell you.' Morning light breaks across Moab. You saddle your donkey and set out with the Moabite princes. But God's anger burns \u2014 for your heart yearns for Balak's reward.",
        renderer: 'donkeyPath',
        chapter: 2,
        choices: [
            { text: "Ride on eagerly, thinking of the reward ahead", next: 'donkeyTurns', faith: -1 },
            { text: "Ride forward soberly, mindful of God's warning", next: 'donkeyTurns', faith: 1 },
            { text: "Pray silently as you ride, asking for clear guidance", next: 'donkeyTurns', faith: 1 }
        ]
    },

    acceptEager: {
        title: "Setting Out",
        text: "You prepare to depart, your heart set on the riches promised. But even as you saddle your donkey, an unease settles in your spirit. God spoke to you in the night: 'Go, but speak only what I tell you.' The road stretches before you.",
        renderer: 'donkeyPath',
        chapter: 2,
        choices: [
            { text: "Push on toward Moab with haste", next: 'donkeyTurns', faith: -1 },
            { text: "Slow down and reflect on God's words", next: 'donkeyTurns', faith: 1 }
        ]
    },

    donkeyTurns: {
        title: "The Donkey Sees",
        text: "Your donkey suddenly veers off the road into a field! You strike her to turn her back. Further on, the path narrows between vineyard walls, and the donkey crushes your foot against the wall. You strike her again. Then in the narrowest passage, she simply lies down beneath you. Furious, you beat her with your staff.",
        renderer: 'donkeySpeaks',
        chapter: 3,
        choices: [
            { text: "Beat the donkey harder \u2014 she must obey", next: 'donkeySpeaks', faith: -2 },
            { text: "Stop and wonder what could be wrong with her", next: 'donkeySpeaks', faith: 1 },
            { text: "Look around carefully \u2014 perhaps she sees something you don't", next: 'donkeySpeaksWise', faith: 2 }
        ]
    },

    donkeySpeaks: {
        title: "The Donkey Speaks",
        text: "Then the Lord opens the donkey's mouth. 'What have I done to you, that you have struck me these three times?' You answer: 'Because you have made a fool of me! If I had a sword, I would kill you!' The donkey replies: 'Am I not your donkey, on which you have ridden all your life? Have I ever done this to you before?'",
        renderer: 'donkeySpeaks',
        chapter: 3,
        choices: [
            { text: "\"No... you haven't.\" Look around with new eyes.", next: 'seeAngel', faith: 1 },
            { text: "Fall silent in astonishment at a speaking donkey", next: 'seeAngel', faith: 0 }
        ]
    },

    donkeySpeaksWise: {
        title: "An Extraordinary Moment",
        text: "Even before the donkey speaks, your keen seer's instinct tells you something supernatural is at work. Then the Lord opens the donkey's mouth: 'What have I done to you?' she asks. Your eyes are already scanning the path ahead, and a shimmering form begins to take shape...",
        renderer: 'donkeySpeaks',
        chapter: 3,
        choices: [
            { text: "Drop to your knees immediately", next: 'seeAngelHumble', faith: 2 },
            { text: "Stare in awe as the vision becomes clear", next: 'seeAngel', faith: 1 }
        ]
    },

    seeAngel: {
        title: "The Angel of the Lord",
        text: "The Lord opens your eyes and you see the angel of the Lord standing in the way, with a drawn sword. You bow your head and fall flat on your face. The angel speaks: 'Why have you struck your donkey three times? I came out to oppose you because your path is reckless before me. The donkey saw me and turned aside. If she had not, I would have killed you.'",
        renderer: 'angelRevealed',
        chapter: 4,
        choices: [
            { text: "\"I have sinned. I will go back if you are displeased.\"", next: 'angelResponse', faith: 1 },
            { text: "Tremble in fear, unable to speak", next: 'angelResponse', faith: 0 },
            { text: "Think about how to continue and still collect the reward", next: 'angelResponseGreed', faith: -2 }
        ]
    },

    seeAngelHumble: {
        title: "The Angel of the Lord",
        text: "You prostrate yourself before the angel, whose drawn sword blazes like fire. Because you approached with humility, the angel speaks gently: 'Go with the men, but speak only what I tell you.' There is a firmness in the command, but also a trust granted to one who shows reverence.",
        renderer: 'angelRevealed',
        chapter: 4,
        choices: [
            { text: "\"I will speak only Your words, nothing more.\"", next: 'arriveBalak', faith: 2 },
            { text: "Rise and continue the journey in solemn obedience", next: 'arriveBalak', faith: 1 }
        ]
    },

    angelResponse: {
        title: "Go, But Obey",
        text: "The angel of the Lord says: 'Go with the men, but speak only the word that I speak to you.' You rise, shaken but resolute. The road to Moab stretches ahead. Balak waits with his altars and his armies, expecting curses. But you carry now only the words God will give you.",
        renderer: 'angelRevealed',
        chapter: 4,
        choices: [
            { text: "Continue to Balak with renewed purpose", next: 'arriveBalak', faith: 1 },
            { text: "Continue, but consider how to please both God and Balak", next: 'arriveBalak', faith: -1 }
        ]
    },

    angelResponseGreed: {
        title: "A Warning Unheeded",
        text: "Even after seeing the angel, your heart calculates. Perhaps there is a way to serve both God and gold. The angel's eyes bore into yours: 'Go, but speak ONLY what I tell you.' The emphasis is unmistakable. You rise and continue, but the drawn sword lingers in your memory.",
        renderer: 'angelRevealed',
        chapter: 4,
        choices: [
            { text: "Fine \u2014 go to Balak and see what happens", next: 'arriveBalak', faith: -1 },
            { text: "Let the fear of that sword change your heart", next: 'arriveBalak', faith: 1 }
        ]
    },

    arriveBalak: {
        title: "Before King Balak",
        text: "Balak meets you at the border of Moab. 'Did I not send for you urgently? Why did you not come sooner? Am I not able to honor you?' You reply: 'I have come, but I can only speak the words God puts in my mouth.' Balak leads you to the high places of Baal, where you can see the edge of the Israelite camp. He builds seven altars and offers seven bulls and seven rams.",
        renderer: 'blessingHill',
        chapter: 5,
        choices: [
            { text: "Open your mouth and speak God's oracle", next: 'firstBlessing', faith: 1 },
            { text: "Try to curse Israel as Balak wants", next: 'cannotCurse', faith: -2 },
            { text: "Wait for the Spirit of God to come upon you", next: 'firstBlessingSpirit', faith: 2 }
        ]
    },

    cannotCurse: {
        title: "Words Beyond Your Control",
        text: "You open your mouth to curse, but blessing pours out instead! The words are not your own: 'How can I curse whom God has not cursed? How can I denounce whom the Lord has not denounced? From the rocky peaks I see them \u2014 a people who live apart, not reckoning themselves among the nations.' Balak's face twists in fury.",
        renderer: 'blessingHill',
        chapter: 5,
        choices: [
            { text: "\"I told you \u2014 I must speak what God puts in my mouth\"", next: 'secondAttempt', faith: 1 },
            { text: "Apologize to Balak and promise to try harder", next: 'secondAttempt', faith: -1 }
        ]
    },

    firstBlessing: {
        title: "The First Oracle",
        text: "The word of the Lord fills you: 'How can I curse whom God has not cursed? Who can count the dust of Jacob? Let me die the death of the righteous, and let my end be like his!' Balak is horrified: 'What have you done? I brought you to curse my enemies, and you have blessed them!'",
        renderer: 'blessingHill',
        chapter: 5,
        choices: [
            { text: "\"Must I not speak what the Lord puts in my mouth?\"", next: 'secondAttempt', faith: 1 },
            { text: "Shrug helplessly at Balak", next: 'secondAttempt', faith: 0 }
        ]
    },

    firstBlessingSpirit: {
        title: "The Spirit Falls",
        text: "The Spirit of God comes upon you powerfully. Your eyes are opened, and you see Israel's camps stretched out tribe by tribe like gardens beside a river, like aloes planted by the Lord. The oracle bursts forth with beauty and authority: 'How lovely are your tents, O Jacob, your dwelling places, O Israel!' Balak clutches at his robes in dismay.",
        renderer: 'blessingHill',
        chapter: 5,
        choices: [
            { text: "Speak on with growing power and conviction", next: 'secondAttempt', faith: 2 },
            { text: "\"I can only speak the Lord's words, King Balak\"", next: 'secondAttempt', faith: 1 }
        ]
    },

    secondAttempt: {
        title: "The Second High Place",
        text: "Balak takes you to another place \u2014 the field of Zophim, on the top of Pisgah. 'Perhaps God will let you curse them from here,' he insists desperately. Again, seven altars, seven bulls, seven rams. Again, you open your mouth...",
        renderer: 'blessingHill',
        chapter: 6,
        choices: [
            { text: "Speak God's word boldly, whatever it may be", next: 'thirdBlessing', faith: 1 },
            { text: "Try to find a loophole in God's command", next: 'noLoophole', faith: -1 }
        ]
    },

    noLoophole: {
        title: "No Loophole",
        text: "You search your mind for some way to satisfy Balak, but the Spirit grips you: 'God is not a man, that He should lie, nor a son of man, that He should change His mind. Has He not said, and will He not do it? I have received a command to bless; He has blessed, and I cannot change it!' Three times now Balak has tried. Three times, blessing.",
        renderer: 'blessingHill',
        chapter: 6,
        choices: [
            { text: "Accept that you cannot fight God's will", next: 'finalProphecy', faith: 1 },
            { text: "Tell Balak there may be another way to harm Israel...", next: 'darkPath', faith: -3 }
        ]
    },

    thirdBlessing: {
        title: "Blessing Upon Blessing",
        text: "A third time, then a fourth! Each oracle more powerful than the last. 'Blessed is everyone who blesses you, and cursed is everyone who curses you!' Balak strikes his hands together in rage: 'I called you to curse my enemies, and you have done nothing but bless them three times! Flee to your own place! I said I would honor you, but the Lord has kept you from honor!'",
        renderer: 'blessingHill',
        chapter: 6,
        choices: [
            { text: "\"Even if Balak gave me his palace full of gold, I could not go beyond the Lord's command\"", next: 'finalProphecy', faith: 2 },
            { text: "Turn to leave, but deliver one final prophecy", next: 'finalProphecy', faith: 1 }
        ]
    },

    darkPath: {
        title: "A Darker Counsel",
        text: "A shadow crosses your heart. You whisper to Balak that though you cannot curse Israel directly, perhaps if Moabite women were to entice the Israelites into idol worship... God's own anger would do what your curses could not. It is your darkest moment \u2014 using prophetic knowledge for destruction rather than blessing.",
        renderer: 'starProphecy',
        chapter: 7,
        choices: [
            { text: "Recoil from your own words \u2014 repent before it's too late", next: 'repentDark', faith: 2 },
            { text: "Leave Balak to execute this plan", next: 'darkEnding', faith: -3 }
        ]
    },

    repentDark: {
        title: "Turning Back",
        text: "The horror of what you almost set in motion strikes you like the angel's sword. You fall to your knees. 'No \u2014 forget what I said. I have seen what God does for Israel. Do not test the Lord.' You rise, and the Spirit falls on you one last time for a prophecy not of curse, but of a distant hope...",
        renderer: 'starProphecy',
        chapter: 7,
        choices: [
            { text: "Deliver the Star Prophecy", next: 'finalProphecy', faith: 2 }
        ]
    },

    finalProphecy: {
        title: "The Star Prophecy",
        text: "The Spirit of God seizes you. Your eyes are opened \u2014 the oracle of one who sees what the Almighty reveals. You look far into the future and speak: 'I see him, but not now. I behold him, but not near. A star shall come out of Jacob, and a scepter shall rise out of Israel.' This final prophecy speaks of a King greater than Balak, greater than any earthly power.",
        renderer: 'starProphecy',
        chapter: 7,
        choices: [
            { text: "Return home in peace, faithful to God's word", next: 'goodEnding', faith: 2 },
            { text: "Depart, humbled by all you have witnessed", next: 'neutralEnding', faith: 0 }
        ]
    },

    goodEnding: {
        title: "A Prophet's Journey Complete",
        text: null,
        renderer: 'ending',
        chapter: 7,
        choices: [],
        ending: true,
        getEndText(faith) {
            if (faith >= 8) {
                return "You depart from Moab, not with gold or silver, but with something far greater \u2014 the memory of God's voice, the sight of His angel, and the words of prophecy that will echo through centuries. You chose obedience over riches, and faithfulness over fame. The star you prophesied still shines. Your faith: " + faith + "/10.";
            } else if (faith >= 5) {
                return "Your journey was marked by struggle and temptation, yet in the end you spoke God's truth. Like many prophets, you stumbled but did not fall. The words God gave you were faithful, even when your heart wavered. You return home, carrying both the weight of your failures and the grace of the words you spoke. Your faith: " + faith + "/10.";
            } else {
                return "You return home troubled. Though God's words prevailed through you, your heart was divided \u2014 torn between obedience and reward, between the Creator and the creation. The prophecy was true despite you, not because of you. Perhaps in the days ahead, you will learn what the donkey already knew: that the Lord's path is the only safe one. Your faith: " + faith + "/10.";
            }
        }
    },

    neutralEnding: {
        title: "The Road Home",
        text: null,
        renderer: 'ending',
        chapter: 7,
        choices: [],
        ending: true,
        getEndText(faith) {
            if (faith >= 6) {
                return "You walk the long road home, replaying every moment. The angel, the donkey, the words that poured through you like water \u2014 none of it was yours, yet you were chosen to carry it. Humility grows in you with every step. The star you prophesied is not yet risen, but you know it will. Your faith: " + faith + "/10.";
            } else {
                return "The road home is long and quiet. Balak's gold stays in Moab. God's words were spoken despite your hesitation. You are left with questions \u2014 about obedience, about what might have been, about the star that will one day rise from Jacob. Perhaps the journey itself was the lesson. Your faith: " + faith + "/10.";
            }
        }
    },

    darkEnding: {
        title: "A Prophet's Downfall",
        text: "You depart Moab, leaving behind a terrible counsel. In the days to come, your advice will lead to great suffering \u2014 for Israel and for yourself. History will remember you as a cautionary tale: a man who heard God's voice, saw God's angel, spoke God's words... and still chose gold over glory. The sword the angel held was a mercy you did not heed.",
        renderer: 'ending',
        chapter: 7,
        choices: [
            { text: "Reflect on what could have been... [Play Again]", next: 'intro', faith: 0, restart: true }
        ],
        ending: true
    }
};

// ── Game Engine ──

function updateFaith(delta) {
    faith = Math.max(0, Math.min(10, faith + delta));
    faithEl.textContent = faith;
}

function showScene(sceneId) {
    const scene = scenes[sceneId];
    if (!scene) return;
    currentScene = scene;

    chapter = scene.chapter;
    chapterEl.textContent = chapter;

    titleEl.textContent = scene.title;
    titleEl.className = 'fade-in';

    const displayText = scene.ending && scene.getEndText ? scene.getEndText(faith) : scene.text;
    textEl.textContent = displayText;
    textEl.className = 'fade-in';

    choicesEl.innerHTML = '';
    scene.choices.forEach((choice, i) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn fade-in';
        btn.style.animationDelay = `${0.2 + i * 0.1}s`;
        btn.textContent = choice.text;
        btn.addEventListener('click', () => {
            if (choice.restart) {
                faith = 5;
                faithEl.textContent = faith;
            }
            updateFaith(choice.faith);
            showScene(choice.next);
        });
        choicesEl.appendChild(btn);
    });

    // Restart animation
    if (animationId) cancelAnimationFrame(animationId);
    animFrame = 0;
    animate();
}

function animate() {
    ctx.clearRect(0, 0, 800, 350);
    if (currentScene && renderers[currentScene.renderer]) {
        renderers[currentScene.renderer](animFrame);
    }
    animFrame++;
    animationId = requestAnimationFrame(animate);
}

// ── Start ──
showScene('intro');
