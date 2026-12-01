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
                  {activeReplay.teammates.map((tm) => (
                    <g key={tm.id}>
                      <circle
                        cx={(tm.x / 100) * PITCH_W}
                        cy={(tm.y / 100) * PITCH_H}
                        r="8"
                        fill="#1e293b"
                        stroke="#94a3b8"
                        strokeWidth="1.5"
                      />
                      <text
                        x={(tm.x / 100) * PITCH_W}
                        y={(tm.y / 100) * PITCH_H + 3}
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontSize="7"
                        fontWeight="700"
                      >
                        {tm.role}
                      </text>
                    </g>
                  ))}
                  {activeReplay.defenders.map((df) => (
                    <g key={df.id}>
                      <circle
                        cx={(df.x / 100) * PITCH_W}
                        cy={(df.y / 100) * PITCH_H}
                        r="8"
                        fill="#4c1d24"
                        stroke="#fb7185"
                        strokeWidth="1.5"
                      />
                      <text
                        x={(df.x / 100) * PITCH_W}
                        y={(df.y / 100) * PITCH_H + 3}
                        textAnchor="middle"
                        fill="#ffe4e6"
                        fontSize="7"
                        fontWeight="700"
                      >
                        {df.role}
                      </text>
                    </g>
                  ))}
                </g>
              )}

              {/* Ball Marker */}
              <circle
                cx={ballPx}
                cy={ballPy}
                r="5.5"
                fill="#ffffff"
                stroke="#0f172a"
                strokeWidth="1.8"
              />

              {/* Active Tracked Player Top-Down Marker */}
              <g>
                <circle
                  cx={playerPx}
                  cy={playerPy}
                  r="18"
                  fill="#5eead4"
                  fillOpacity="0.22"
                />
                <circle
                  cx={playerPx}
                  cy={playerPy}
                  r="10.5"
                  fill="#5eead4"
                  stroke="#0f172a"
                  strokeWidth="2.5"
                />
                <text
                  x={playerPx}
                  y={playerPy - 15}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="700"
                >
                  {player.player_name.split(' ').slice(-1)[0]}
                </text>
              </g>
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
