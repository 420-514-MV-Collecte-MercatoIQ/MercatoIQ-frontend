import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, MessageSquareText, Pencil, ShieldAlert, Trash2 } from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/httpClient';
import { Card } from '../../../shared/components/ui/Card';
import { Button } from '../../../shared/components/ui/Button';
import { Badge } from '../../../shared/components/ui/Badge';
import { ConfirmDialog } from '../../../shared/components/ui/Modal';
import { ApiErrorBanner, LoadingSkeleton } from '../../../shared/components/ui/StateFeedback';
import { useToast } from '../../../shared/context/ToastContext';
import { useDocumentTitle } from '../../../shared/hooks/useDocumentTitle';
import { useCanMutate } from '../../../shared/hooks/useCanMutate';
import { useScoutingCopilotOptional } from '../../copilot/context/ScoutingCopilotContext';
import { useTransfersQuery } from '../../transfers/hooks/useTransfersQueries';
import { PlayerFormModal } from '../components/PlayerFormModal';
import { PlayerMovementSimulator } from '../components/PlayerMovementSimulator';
import { PlayerOfficialCard } from '../components/PlayerOfficialCard';
import { PlayerTacticalDossier } from '../components/PlayerTacticalDossier';
import { PlayerTransferHistory } from '../components/PlayerTransferHistory';
import { PlayerValuationChart } from '../components/PlayerValuationChart';
import { buildPlayerScoutingProfile } from '../utils/playerScoutingProfile';
import {
  useDeletePlayerMutation,
  usePlayerDetailQuery,
} from '../hooks/usePlayersQueries';

export function PlayerDetailPage() {
  const { id } = useParams();
  const playerId = Number(id);
  const isValidPlayerId = Number.isInteger(playerId) && playerId > 0;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { canMutate } = useCanMutate();
  const copilot = useScoutingCopilotOptional();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const playerQuery = usePlayerDetailQuery(isValidPlayerId ? playerId : 0);
  const transfersQuery = useTransfersQuery(
    { player_id: playerId, page: 1, limit: 20 },
    isValidPlayerId,
  );
  const deleteMutation = useDeletePlayerMutation();

  const player = playerQuery.data;
  useDocumentTitle(player?.player_name || t('players.title'));

  const handleDelete = async () => {
    if (!player) return;
    try {
      await deleteMutation.mutateAsync(player.player_id);
      showToast(t('players.deletedSuccess'), 'success');
      navigate('/players');
    } catch (err) {
      showToast(getApiErrorMessage(err, t('errors.deleteFailed')), 'error');
    }
  };

  if (!isValidPlayerId) {
    return (
      <div className="space-y-4">
        <Link
          to="/players"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t('common.backToList')}
        </Link>
        <div role="alert" className="max-w-lg">
          <Card padding="lg" className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-[var(--accent-negative-soft)] text-[var(--accent-negative)] flex items-center justify-center shrink-0">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  {t('errors.invalidPlayerIdTitle')}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {t('errors.invalidPlayerIdDescription')}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (playerQuery.isLoading) {
    return (
      <Card>
        <LoadingSkeleton rows={6} />
      </Card>
    );
  }

  if (playerQuery.isError || !player) {
    return (
      <div className="space-y-4">
        <Link
          to="/players"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t('common.backToList')}
        </Link>
        <ApiErrorBanner error={playerQuery.error} onRetry={() => void playerQuery.refetch()} />
      </div>
    );
  }

  const scoutingProfile = buildPlayerScoutingProfile(player);

  return (
    <div className="space-y-5">
      {/* Compact Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <Link
            to="/players"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('common.backToList')}
          </Link>
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {player.player_name}
              </h1>
              <Badge tone="neutral" className="font-mono-num">
                #{player.player_id}
              </Badge>
              {player.position && (
                <Badge tone="primary">
                  {t(`positions.${player.position}`, { defaultValue: player.position })}
                </Badge>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              {[player.nationality, player.sub_position, scoutingProfile.bestSkill]
                .filter(Boolean)
                .join(' · ') || t('common.unknown')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {copilot && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<MessageSquareText className="h-4 w-4" />}
              onClick={() =>
                copilot.openCopilot({
                  type: 'player',
                  id: player.player_id,
                  name: player.player_name,
                  initialPrompt: t('copilot.playerQuickPrompt', { name: player.player_name }),
                })
              }
            >
              {t('playerDossier.askCopilot')}
            </Button>
          )}
          {canMutate && (
            <>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Pencil className="h-4 w-4" />}
                onClick={() => setEditOpen(true)}
              >
                {t('common.edit')}
              </Button>
              <Button
                variant="danger"
                size="sm"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => setDeleteOpen(true)}
              >
                {t('common.delete')}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Unified Official Shield Card, Bio Matrix & PlayStyles */}
      <PlayerOfficialCard player={player} profile={scoutingProfile} />

      {/* Top-Down 2D Match Movement Simulator */}
      <PlayerMovementSimulator player={player} profile={scoutingProfile} />

      {/* Analytical Radar, Corridor Splits & 12-Metric Per-90 Telemetry */}
      <PlayerTacticalDossier player={player} profile={scoutingProfile} />

      {/* Historical Market Valuations & Transfer Ledger */}
      <div className="grid xl:grid-cols-12 gap-5">
        <PlayerValuationChart valuations={player.market_valuations ?? []} />
        <PlayerTransferHistory
          transfers={transfersQuery.data?.data ?? []}
          isLoading={transfersQuery.isLoading}
          isError={transfersQuery.isError}
          error={transfersQuery.error}
          onRetry={() => void transfersQuery.refetch()}
        />
      </div>

      <PlayerFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        editingPlayer={player}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => void handleDelete()}
        title={t('players.deleteTitle')}
        description={t('players.deleteConfirm', {
          name: player.player_name,
          id: player.player_id,
        })}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
