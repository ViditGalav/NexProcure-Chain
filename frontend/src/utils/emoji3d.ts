// Microsoft Fluent Emoji 3D - Free, open source high-quality 3D emojis
// Source: https://github.com/microsoft/fluentui-emoji
const BASE = 'https://raw.githubusercontent.com/nicepkg/gpt-runner/main/packages/gpt-runner-web/public/emojis';
const FLUENT = 'https://em-content.zobj.net/source/microsoft-teams/363';

// Using high-quality emoji PNG sources
export const EMOJI_3D = {
    // Core app emojis
    shield: `${FLUENT}/shield.png`,
    lock: `${FLUENT}/locked.png`,
    rocket: `${FLUENT}/rocket.png`,
    star: `${FLUENT}/star.png`,
    trophy: `${FLUENT}/trophy.png`,
    money: `${FLUENT}/money-bag.png`,
    chart: `${FLUENT}/chart-increasing.png`,
    document: `${FLUENT}/page-facing-up.png`,
    robot: `${FLUENT}/robot.png`,
    handshake: `${FLUENT}/handshake.png`,
    check: `${FLUENT}/check-mark-button.png`,
    warning: `${FLUENT}/warning.png`,
    fire: `${FLUENT}/fire.png`,
    gem: `${FLUENT}/gem-stone.png`,
    building: `${FLUENT}/office-building.png`,
    worker: `${FLUENT}/construction-worker.png`,
    tools: `${FLUENT}/hammer-and-wrench.png`,
    target: `${FLUENT}/direct-hit.png`,
    magnify: `${FLUENT}/magnifying-glass-tilted-left.png`,
    link: `${FLUENT}/link.png`,
    sparkles: `${FLUENT}/sparkles.png`,
    crown: `${FLUENT}/crown.png`,
    key: `${FLUENT}/key.png`,
    fox: `${FLUENT}/fox.png`,
    brain: `${FLUENT}/brain.png`,
    globe: `${FLUENT}/globe-showing-americas.png`,
    wave: `${FLUENT}/waving-hand.png`,
    party: `${FLUENT}/party-popper.png`,
    lightning: `${FLUENT}/high-voltage.png`,
    clock: `${FLUENT}/alarm-clock.png`,
    scales: `${FLUENT}/balance-scale.png`,
} as const;

// Fallback: use native emoji if image fails to load
export function Emoji3D({ name, size = 48, className = '' }: { name: keyof typeof EMOJI_3D; size?: number; className?: string }) {
    const fallbackEmoji: Record<string, string> = {
        shield: '🛡️', lock: '🔒', rocket: '🚀', star: '⭐', trophy: '🏆',
        money: '💰', chart: '📈', document: '📄', robot: '🤖', handshake: '🤝',
        check: '✅', warning: '⚠️', fire: '🔥', gem: '💎', building: '🏢',
        worker: '👷', tools: '🔧', target: '🎯', magnify: '🔍', link: '🔗',
        sparkles: '✨', crown: '👑', key: '🔑', fox: '🦊', brain: '🧠',
        globe: '🌍', wave: '👋', party: '🎉', lightning: '⚡', clock: '⏰',
        scales: '⚖️',
    };

    return `<img src="${EMOJI_3D[name]}" alt="${name}" width="${size}" height="${size}" class="${className}" onerror="this.style.display='none';this.nextElementSibling.style.display='inline'" /><span style="display:none;font-size:${size * 0.75}px">${fallbackEmoji[name] || '❓'}</span>`;
}
