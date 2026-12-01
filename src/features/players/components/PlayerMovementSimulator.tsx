import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  Flame,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Users,
} from 'lucide-react';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { Card, CardHeader } from '../../../shared/components/ui/Card';
import type { SilverPlayer } from '../../../shared/types/domain.types';
import { cn } from '../../../shared/utils/formatters';
import type {
  MatchReplaySequence,
  PlayerScoutingProfile,
  ReplayKeyframe,
} from '../utils/playerScoutingProfile';

interface PlayerMovementSimulatorProps {
  player: SilverPlayer;
  profile: PlayerScoutingProfile;
}

const PITCH_W = 600;
const PITCH_H = 380;

function interpolateKeyframe(keyframes: ReplayKeyframe[], currentTime: number): ReplayKeyframe {
  if (keyframes.length === 0) {
    return { t: 0, x: 50, y: 50, ballX: 50, ballY: 50, speedKmh: 0, zone: 'Midfield' };
  }
  if (currentTime <= keyframes[0].t) return keyframes[0];
  const last = keyframes[keyframes.length - 1];
  if (currentTime >= last.t) return last;

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (currentTime >= a.t && currentTime <= b.t) {
      const span = Math.max(0.001, b.t - a.t);
      const ratio = (currentTime - a.t) / span;
      return {
        t: currentTime,
        x: a.x + (b.x - a.x) * ratio,
        y: a.y + (b.y - a.y) * ratio,
        ballX: a.ballX + (b.ballX - a.ballX) * ratio,
        ballY: a.ballY + (b.ballY - a.ballY) * ratio,
        speedKmh: Math.round((a.speedKmh + (b.speedKmh - a.speedKmh) * ratio) * 10) / 10,
        zone: ratio >= 0.5 ? b.zone : a.zone,
        event: ratio >= 0.55 ? b.event : a.event,
      };
    }
  }
  return last;
}

function angleBetweenDeg(x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (Math.hypot(dx, dy) < 0.01) return 0;
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

function computeHeadingDeg(keyframes: ReplayKeyframe[], currentTime: number): number {
  if (keyframes.length < 2) return 0;
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (currentTime <= b.t || i === keyframes.length - 2) {
      return angleBetweenDeg(a.x, a.y, b.x, b.y);
    }
  }
  return 0;
}

interface TopDownPlayerProps {
  x: number;
  y: number;
  headingDeg: number;
  jerseyColor: string;
  trimColor: string;
  hairColor: string;
  skinColor: string;
  label: string;
  isTracked?: boolean;
  isSprinting?: boolean;
  stridePhase?: number;
}

function TopDownPlayer({
  x,
  y,
  headingDeg,
  jerseyColor,
  trimColor,
  hairColor,
  skinColor,
  label,
  isTracked = false,
  isSprinting = false,
  stridePhase = 0,
}: TopDownPlayerProps) {
  const scale = isTracked ? 1.18 : 0.96;
  const strideOffset = isTracked ? Math.sin(stridePhase) * 2.8 : 0;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      {/* Turf highlight ring & sprint vector for the tracked target */}
      {isTracked && (
        <>
          <circle r="20" fill="#10b981" fillOpacity="0.16" />
          <circle
            r="16.5"
            fill="none"
            stroke="#5eead4"
            strokeWidth="1.2"
            strokeDasharray="4 3"
            strokeOpacity="0.8"
          />
        </>
      )}

      {/* Ground shadow */}
      <ellipse
        cx="1.8"
        cy="3.6"
        rx={8.5 * scale}
        ry={10.5 * scale}
        fill="rgba(0, 0, 0, 0.38)"
      />

      {/* Oriented top-down body (facing +X at 0 deg) */}
      <g transform={`rotate(${headingDeg.toFixed(1)}) scale(${scale})`}>
        {isTracked && isSprinting && (
          <path
            d="M 11 -4 L 18 0 L 11 4"
            fill="none"
            stroke="#5eead4"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.85"
          />
        )}

        {/* Left & right boots */}
        <ellipse
          cx={3.2 + strideOffset}
          cy="-4.2"
          rx="3.3"
          ry="1.7"
          fill="#0f172a"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="0.6"
        />
        <ellipse
          cx={3.2 - strideOffset}
          cy="4.2"
          rx="3.3"
          ry="1.7"
          fill="#0f172a"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="0.6"
        />

        {/* Subtle forearms */}
        <ellipse cx="1.2" cy="-9.2" rx="2.8" ry="1.8" fill={skinColor} />
        <ellipse cx="1.2" cy="9.2" rx="2.8" ry="1.8" fill={skinColor} />

        {/* Athletic shoulders & jersey torso */}
        <rect
          x="-5.2"
          y="-9.2"
          width="10.4"
          height="18.4"
          rx="5.2"
          fill={jerseyColor}
          stroke={trimColor}
          strokeWidth="1.2"
        />

        {/* Shoulder / collar trim */}
        <path
          d="M -2.2 -8.2 L 1.8 -8.2 M -2.2 8.2 L 1.8 8.2"
          stroke={trimColor}
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Head & hair from top-down angle */}
        <circle cx="0.6" cy="0" r="4.1" fill={skinColor} stroke="rgba(15,23,42,0.45)" strokeWidth="0.7" />
        <path
          d="M -3.5 0 A 4.1 4.1 0 0 1 2.2 -3.8 A 3.4 3.4 0 0 0 2.2 3.8 A 4.1 4.1 0 0 1 -3.5 0 Z"
          fill={hairColor}
        />
      </g>

      {/* Crisp readable role / surname pill */}
      {isTracked ? (
        <g transform="translate(0, -24)">
          <rect
            x={-(label.length * 3.5 + 8)}
            y="-8"
            width={label.length * 7 + 16}
            height="15"
            rx="7.5"
            fill="rgba(15, 23, 42, 0.9)"
            stroke="#5eead4"
            strokeWidth="1"
          />
          <text
            x="0"
            y="2.5"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="9"
            fontWeight="700"
          >
            {label}
          </text>
        </g>
      ) : (
        <g transform="translate(0, 15.5)">
          <rect
            x="-10.5"
            y="-5.5"
            width="21"
            height="10.5"
            rx="5"
            fill="rgba(15, 23, 42, 0.78)"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="0.6"
          />
          <text
            x="0"
            y="2"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="6.5"
            fontWeight="700"
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
}

function buildPartialTrail(keyframes: ReplayKeyframe[], currentTime: number): string {
  if (keyframes.length === 0) return '';
  const pts: Array<[number, number]> = [];
  for (const kf of keyframes) {
    if (kf.t <= currentTime) {
      pts.push([(kf.x / 100) * PITCH_W, (kf.y / 100) * PITCH_H]);
    }
  }
  const live = interpolateKeyframe(keyframes, currentTime);
  pts.push([(live.x / 100) * PITCH_W, (live.y / 100) * PITCH_H]);
  return pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
}

export function PlayerMovementSimulator({
  player,
  profile,
}: PlayerMovementSimulatorProps) {
  const { t } = useTranslation();
  const replays: MatchReplaySequence[] = profile.replays;

  const [selectedReplayId, setSelectedReplayId] = useState<string>(replays[0]?.id ?? '');
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<0.5 | 1 | 2>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showContextActors, setShowContextActors] = useState(true);

  const activeReplay = useMemo(
    () => replays.find((r) => r.id === selectedReplayId) ?? replays[0],
    [replays, selectedReplayId],
  );

  useEffect(() => {
    setSelectedReplayId(replays[0]?.id ?? '');
    setCurrentTime(0);
    setIsPlaying(false);
  }, [player.player_id, replays]);

  useEffect(() => {
    if (!isPlaying || !activeReplay || typeof requestAnimationFrame === 'undefined') {
      return;
    }
    let frameId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dtSec = ((now - lastTs) / 1000) * speedMultiplier;
      lastTs = now;
      setCurrentTime((prev) => {
        const next = prev + dtSec;
        if (next >= activeReplay.durationSec) {
          setIsPlaying(false);
          return activeReplay.durationSec;
        }
        return next;
      });
      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, speedMultiplier, activeReplay]);

  if (!activeReplay) return null;

  const live = interpolateKeyframe(activeReplay.keyframes, currentTime);
  const headingDeg = computeHeadingDeg(activeReplay.keyframes, currentTime);
  const trailPoints = buildPartialTrail(activeReplay.keyframes, currentTime);
  const playerPx = (live.x / 100) * PITCH_W;
  const playerPy = (live.y / 100) * PITCH_H;
  const ballPx = (live.ballX / 100) * PITCH_W;
  const ballPy = (live.ballY / 100) * PITCH_H;

  const handleSelectReplay = (replayId: string) => {
    setSelectedReplayId(replayId);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    if (currentTime >= activeReplay.durationSec) {
      setCurrentTime(0);
    }
    setIsPlaying((prev) => !prev);
  };

  return (
    <Card className="space-y-5">
      <CardHeader
        kicker={t('movementSim.kicker')}
        title={t('movementSim.title')}
        subtitle={t('movementSim.subtitle', { name: player.player_name })}
        action={
          <Badge tone="primary" className="font-mono-num">
            {activeReplay.minute} · {activeReplay.xgImpact}
          </Badge>
        }
      />

      {/* Latest Match Replay Selector Pills */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={t('movementSim.selectMatch')}>
        {replays.map((rep) => {
          const isActive = rep.id === activeReplay.id;
          return (
            <button
              key={rep.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectReplay(rep.id)}
              className={cn(
                'px-3.5 py-2 rounded-2xl text-left border transition-all cursor-pointer',
                isActive
                  ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] border-transparent shadow-[var(--shadow-pill)]'
                  : 'bg-[var(--bg-surface-elevated)]/65 text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]',
              )}
            >
              <div className="text-xs font-bold">{rep.matchLabel}</div>
              <div className={cn('text-[10px]', isActive ? 'opacity-80' : 'text-[var(--text-muted)]')}>
                {rep.competition} · {rep.minute} · {rep.outcomeTag}
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Top-Down 2D Pitch Simulation */}
      <div className="grid xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-3">
          <div className="relative w-full aspect-[600/380] rounded-[20px] overflow-hidden border border-[var(--border-subtle)] bg-[#0f241c] shadow-inner">
            <svg
              viewBox={`0 0 ${PITCH_W} ${PITCH_H}`}
              className="h-full w-full block"
              role="img"
              aria-label={t('movementSim.pitchAriaLabel', {
                name: player.player_name,
                opponent: activeReplay.opponent,
              })}
            >
              {/* Alternating mowed grass strips */}
              {Array.from({ length: 10 }).map((_, idx) => (
                <rect
                  key={idx}
                  x={idx * 60}
                  y={0}
                  width={60}
                  height={PITCH_H}
                  fill={idx % 2 === 0 ? '#112a20' : '#0e231a'}
                />
              ))}

              {/* Standard FIFA Pitch Markings (Top-Down) */}
              <g stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" fill="none">
                <rect x="20" y="18" width="560" height="344" rx="4" />
                <line x1="300" y1="18" x2="300" y2="362" />
                <circle cx="300" cy="190" r="46" />
                <circle cx="300" cy="190" r="2.5" fill="rgba(255,255,255,0.45)" />
                {/* Left Penalty Area */}
                <rect x="20" y="96" width="84" height="188" />
                <rect x="20" y="140" width="30" height="100" />
                <path d="M 104 152 A 44 44 0 0 1 104 228" />
                {/* Right Penalty Area (Attacking Direction ->) */}
                <rect x="496" y="96" width="84" height="188" />
                <rect x="550" y="140" width="30" height="100" />
                <path d="M 496 152 A 44 44 0 0 0 496 228" />
                {/* Goals */}
                <rect x="10" y="164" width="10" height="52" strokeOpacity="0.55" />
                <rect x="580" y="164" width="10" height="52" strokeOpacity="0.55" />
              </g>

              {/* Attacking direction arrow */}
              <text
                x="568"
                y="34"
                textAnchor="end"
                fill="rgba(255,255,255,0.45)"
                fontSize="10"
                fontWeight="700"
              >
                ATTACK →
              </text>

              {/* Optional Heatmap Overlay */}
              {showHeatmap &&
                activeReplay.heatmapZones.map((hz, i) => (
                  <circle
                    key={i}
                    cx={(hz.x / 100) * PITCH_W}
                    cy={(hz.y / 100) * PITCH_H}
                    r={hz.r * 2.4}
                    fill="#f97316"
                    fillOpacity={hz.intensity * 0.24}
                  />
                ))}

              {/* Full Faint Sequence Path */}
              <polyline
                points={activeReplay.keyframes
                  .map((k) => `${((k.x / 100) * PITCH_W).toFixed(1)},${((k.y / 100) * PITCH_H).toFixed(1)}`)
                  .join(' ')}
                fill="none"
                stroke="rgba(94, 234, 212, 0.25)"
                strokeWidth="2"
                strokeDasharray="5 5"
              />

              {/* Live Progressive Run Trail */}
              <polyline
                points={trailPoints}
                fill="none"
                stroke="#5eead4"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Keyframe Waypoints */}
              {activeReplay.keyframes.map((kf, idx) => (
                <circle
                  key={idx}
                  cx={(kf.x / 100) * PITCH_W}
                  cy={(kf.y / 100) * PITCH_H}
                  r={3.5}
                  fill={kf.t <= currentTime ? '#5eead4' : 'rgba(255,255,255,0.35)'}
                />
              ))}

              {/* Teammates & Defenders Context Layer */}
              {showContextActors && (
                <g>
                  {activeReplay.teammates.map((tm, idx) => (
                    <TopDownPlayer
                      key={tm.id}
                      x={(tm.x / 100) * PITCH_W}
                      y={(tm.y / 100) * PITCH_H}
                      headingDeg={angleBetweenDeg(tm.x, tm.y, live.ballX, live.ballY)}
                      jerseyColor="#1d4ed8"
                      trimColor="#93c5fd"
                      hairColor={idx % 2 === 0 ? '#1e293b' : '#451a03'}
                      skinColor={idx % 2 === 0 ? '#e0ac69' : '#c68642'}
                      label={tm.role}
                    />
                  ))}
                  {activeReplay.defenders.map((df, idx) => (
                    <TopDownPlayer
                      key={df.id}
                      x={(df.x / 100) * PITCH_W}
                      y={(df.y / 100) * PITCH_H}
                      headingDeg={angleBetweenDeg(df.x, df.y, live.ballX, live.ballY)}
                      jerseyColor="#be123c"
                      trimColor="#fda4af"
                      hairColor={idx % 2 === 0 ? '#0f172a' : '#78350f'}
                      skinColor={idx % 2 === 0 ? '#f1c27d' : '#8d5524'}
                      label={df.role}
                    />
                  ))}
                </g>
              )}

              {/* Realistic Football Marker */}
              <g transform={`translate(${ballPx.toFixed(1)}, ${ballPy.toFixed(1)})`}>
                <ellipse cx="1.5" cy="2.5" rx="5.5" ry="4.5" fill="rgba(0,0,0,0.4)" />
                <circle r="5.5" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.2" />
                <polygon
                  points="0,-2.3 2.2,-0.7 1.4,1.9 -1.4,1.9 -2.2,-0.7"
                  fill="#0f172a"
                />
                <line x1="0" y1="-2.3" x2="0" y2="-5.2" stroke="#0f172a" strokeWidth="0.9" />
                <line x1="2.2" y1="-0.7" x2="4.9" y2="-1.6" stroke="#0f172a" strokeWidth="0.9" />
                <line x1="-2.2" y1="-0.7" x2="-4.9" y2="-1.6" stroke="#0f172a" strokeWidth="0.9" />
                <line x1="1.4" y1="1.9" x2="3.2" y2="4.4" stroke="#0f172a" strokeWidth="0.9" />
                <line x1="-1.4" y1="1.9" x2="-3.2" y2="4.4" stroke="#0f172a" strokeWidth="0.9" />
              </g>

              {/* Active Tracked Player Top-Down Marker */}
              <TopDownPlayer
                x={playerPx}
                y={playerPy}
                headingDeg={headingDeg}
                jerseyColor="#10b981"
                trimColor="#a7f3d0"
                hairColor="#0f172a"
                skinColor="#c68642"
                label={player.player_name.split(' ').slice(-1)[0]}
                isTracked
                isSprinting={live.speedKmh >= 24}
                stridePhase={currentTime * 11}
              />
            </svg>
          </div>

          {/* Playback Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--bg-surface-elevated)]/65 px-4 py-3">
            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                leftIcon={isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                onClick={handleTogglePlay}
              >
                {isPlaying ? t('movementSim.pause') : t('movementSim.play')}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentTime(0);
                }}
              >
                {t('common.reset')}
              </Button>
              <div className="flex items-center gap-1 pl-1">
                {([0.5, 1, 2] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setSpeedMultiplier(spd)}
                    className={cn(
                      'px-2 py-1 rounded-full text-[11px] font-mono-num font-semibold cursor-pointer transition-colors',
                      speedMultiplier === spd
                        ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                    )}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-w-[160px] flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={activeReplay.durationSec}
                step={0.1}
                value={currentTime}
                aria-label={t('movementSim.timelineLabel')}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentTime(Number(e.target.value));
                }}
                className="w-full accent-[var(--accent-primary)] cursor-pointer"
              />
              <span className="text-xs font-mono-num text-[var(--text-secondary)] shrink-0">
                {currentTime.toFixed(1)}s / {activeReplay.durationSec.toFixed(1)}s
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={showHeatmap}
                onClick={() => setShowHeatmap((v) => !v)}
                className={cn(
                  'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors',
                  showHeatmap
                    ? 'bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)] border-[var(--accent-secondary)]/30'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-subtle)]',
                )}
              >
                <Flame className="h-3 w-3" />
                {t('movementSim.heatmap')}
              </button>
              <button
                type="button"
                aria-pressed={showContextActors}
                onClick={() => setShowContextActors((v) => !v)}
                className={cn(
                  'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors',
                  showContextActors
                    ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]/30'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-subtle)]',
                )}
              >
                <Users className="h-3 w-3" />
                {t('movementSim.tacticalShape')}
              </button>
            </div>
          </div>
        </div>

        {/* Live Telemetry & Replay Keyframes Breakdown */}
        <div className="xl:col-span-4 space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-[var(--bg-surface-elevated)]/65 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                <Gauge className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>{t('movementSim.liveSpeed')}</span>
              </div>
              <div className="text-2xl font-bold font-mono-num text-[var(--text-primary)] mt-1">
                {live.speedKmh.toFixed(1)} <span className="text-xs font-normal">km/h</span>
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--bg-surface-elevated)]/65 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                <Activity className="h-3.5 w-3.5 text-[var(--accent-positive)]" />
                <span>{t('movementSim.activeZone')}</span>
              </div>
              <div className="text-xs font-bold text-[var(--text-primary)] mt-2 leading-snug">
                {live.zone}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-4 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {t('movementSim.sequenceTimeline')}
            </div>
            <div className="space-y-2">
              {activeReplay.keyframes.map((kf, idx) => {
                const isReached = currentTime >= kf.t;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentTime(kf.t);
                    }}
                    className={cn(
                      'w-full text-left flex items-start gap-2.5 rounded-xl px-2.5 py-2 transition-colors cursor-pointer',
                      isReached
                        ? 'bg-[var(--bg-surface)] shadow-xs'
                        : 'opacity-65 hover:opacity-100',
                    )}
                  >
                    <span className="font-mono-num text-[11px] font-bold text-[var(--accent-primary)] pt-0.5 shrink-0">
                      {kf.t.toFixed(1)}s
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[var(--text-primary)]">
                        {kf.event || kf.zone}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] font-mono-num">
                        {kf.zone} · {kf.speedKmh.toFixed(1)} km/h
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
