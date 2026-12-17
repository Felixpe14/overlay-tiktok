const giftImage = document.querySelector('#gift-image');
const giftQuantity = document.querySelector('#gift-quantity');
const goalCount = document.querySelector('#goal-count');
const goalAction = document.querySelector('#goal-action');
const objectiveRow = document.querySelector('#objective-row');
const salvationTimer = document.querySelector('#salvation-timer');
const resetMessage = document.querySelector('#reset-message');
const saverMessage = document.querySelector('#saver-message');
const saverAvatar = document.querySelector('#saver-avatar');
const saverName = document.querySelector('#saver-name');
const queuedShield = document.querySelector('#queued-shield');
const connectionStatus = document.querySelector('#connection-status');

function textValue(node, value) {
  node.textContent = value == null ? '' : String(value);
}
function render(state) {
  connectionStatus.hidden = state.online === true;
  textValue(connectionStatus, connectionStatus.hidden ? '' : 'Esperando conexión con TikTok Gift Hotkeys');
  if (state.phase === 'reset' || state.phase === 'saved') {
    objectiveRow.hidden = true;
    salvationTimer.hidden = true;
    const saver = state.phase === 'saved' ? state.saver : null;
    saverMessage.hidden = !saver || !saver.name;
    resetMessage.hidden = Boolean(saver && saver.name);
    textValue(resetMessage, state.phase === 'saved' ? 'SALVADO' : 'RESET');
    if (saver && saver.name) {
      textValue(saverName, saver.name);
      saverAvatar.hidden = !saver.avatarUrl;
      saverAvatar.src = saver.avatarUrl || '';
    }
    const shields = Number.isSafeInteger(state.queuedShield) ? Math.max(0, state.queuedShield) : 0;
    queuedShield.hidden = shields === 0;
    textValue(queuedShield, shields === 1 ? 'CAPIBARA EXTRA: ESCUDO LISTO' : shields + ' CAPIBARAS EXTRA: ESCUDO LISTO');
    return;
  }
  resetMessage.hidden = true;
  saverMessage.hidden = true;
  const saving = state.goalSide === 'save';
  giftImage.src = saving ? '/assets/capibara.png' : '/assets/dona.png';
  giftImage.alt = saving ? 'Capibara' : 'Dona';
  textValue(goalAction, saving ? 'SALVAR' : 'REINICIAR');
  goalAction.classList.toggle('save-action', saving);
  const count = Number.isSafeInteger(state.goalCount) ? Math.max(0, state.goalCount) : 0;
  textValue(goalCount, count);
  giftQuantity.hidden = count <= 1;
  objectiveRow.hidden = false;
  const countdown = Number.isSafeInteger(state.countdown) && state.countdown >= 0 ? state.countdown : null;
  salvationTimer.hidden = countdown === null;
  textValue(salvationTimer, countdown);
}
async function refresh() {
  try {
    const response = await fetch('/api/state', { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    render(await response.json());
  } catch (_error) {
    connectionStatus.hidden = false;
    textValue(connectionStatus, 'No se pudo conectar con el servidor de Render');
  }
}
void refresh();
window.setInterval(refresh, 1000);