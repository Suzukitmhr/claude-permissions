// statusLine: 接続先（Team / Bedrock）・モデル・エフォート・セッション名を表示する。
// 例: "Team | Opus | high | ステータスラインの改善"
// 引数に接続先（team | bedrock）を受け取り、stdin の statusLine JSON から
// model.display_name・effort.level・session_name を読む。providers/team.json / bedrock.json の statusLine から呼ばれる。
// session_name は /rename・--name で付けた名前、無ければ AI 生成タイトル（/resume 一覧のタイトル）。
// JSON が読めない・項目が無い（エフォート非対応モデル、タイトル未生成等）場合は、その項目を省略する。
const LABELS = { team: 'Team', bedrock: 'Bedrock' };
const MAX_TITLE = 40;

function truncate(text) {
  const chars = Array.from(text); // サロゲートペアを壊さない
  return chars.length > MAX_TITLE ? chars.slice(0, MAX_TITLE).join('') + '…' : text;
}

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { input += chunk; });
process.stdin.on('end', () => {
  let data = {};
  try { data = JSON.parse(input) || {}; } catch { /* 空・不正 JSON は接続先だけ表示 */ }

  const title = typeof data.session_name === 'string' ? data.session_name.trim() : '';

  const parts = [
    LABELS[process.argv[2]],
    data.model && data.model.display_name,
    data.effort && data.effort.level,
    title && truncate(title),
  ].filter(Boolean);

  process.stdout.write(parts.join(' | '));
});
