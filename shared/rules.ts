import type { ExplainResponse, Language } from './types';

interface Rule {
  test: RegExp;
  en: { title: string; explanation: string; fix: string[] };
  sw: { title: string; explanation: string; fix: string[] };
}

const CONSOLE = 'https://build.avax.network/console';

/**
 * Plain-language answers for the errors newcomers hit most. These work offline and without an AI key.
 * Kiswahili text is a first draft and should be reviewed by a native speaker.
 */
const RULES: Rule[] = [
  {
    test: /user rejected|user denied|denied transaction signature|ACTION_REJECTED|rejected the request/i,
    en: {
      title: 'You cancelled the request in your wallet',
      explanation: 'The wallet asked you to approve this action and it was rejected, so nothing was sent to the network. No gas was spent.',
      fix: ['Try again and press Confirm in the wallet popup.', 'If no popup appears, open the wallet extension and check for a pending request.'],
    },
    sw: {
      title: 'Ulikataa ombi kwenye wallet yako',
      explanation: 'Wallet ilikuomba uidhinishe kitendo hiki lakini kilikataliwa, kwa hiyo hakuna kilichotumwa kwenye mtandao. Hakuna gesi iliyotumika.',
      fix: ['Jaribu tena na ubonyeze Confirm kwenye dirisha la wallet.', 'Kama dirisha halionekani, fungua wallet na uangalie ombi linalosubiri.'],
    },
  },
  {
    test: /insufficient funds|exceeds balance|insufficient balance|insufficient.*for gas/i,
    en: {
      title: 'Not enough test AVAX to pay for gas',
      explanation: 'Every transaction costs a small fee (gas) paid in AVAX. Your wallet on Fuji has less than the fee plus any amount you tried to send.',
      fix: [`Get free test AVAX from the Fuji faucet in the Avalanche Builder Console: ${CONSOLE}`, 'Check the wallet is on Avalanche Fuji (chain 43113), not mainnet.', 'If you are sending AVAX with the call, leave a little extra for gas.'],
    },
    sw: {
      title: 'AVAX ya majaribio haitoshi kulipia gesi',
      explanation: 'Kila muamala una ada ndogo (gesi) inayolipwa kwa AVAX. Wallet yako kwenye Fuji ina kiasi kidogo kuliko ada pamoja na kiasi ulichojaribu kutuma.',
      fix: [`Pata AVAX ya majaribio bure kwenye faucet ya Fuji ndani ya Avalanche Builder Console: ${CONSOLE}`, 'Hakikisha wallet iko kwenye Avalanche Fuji (chain 43113), si mainnet.', 'Ukituma AVAX pamoja na wito, acha ziada kidogo kwa ajili ya gesi.'],
    },
  },
  {
    test: /wrong network|chain mismatch|unsupported chain|does not match the target chain|invalid chain|chainid/i,
    en: {
      title: 'Your wallet is on the wrong network',
      explanation: 'The app expects Avalanche Fuji testnet (chain ID 43113) but your wallet is connected to a different network.',
      fix: ['Use the "Switch to Fuji" button in the app, or change the network in your wallet.', 'Never deploy test contracts on mainnet by mistake: mainnet uses real money.'],
    },
    sw: {
      title: 'Wallet yako iko kwenye mtandao usio sahihi',
      explanation: 'Programu inatarajia Avalanche Fuji testnet (chain ID 43113) lakini wallet yako imeunganishwa kwenye mtandao mwingine.',
      fix: ['Tumia kitufe cha "Switch to Fuji" kwenye programu, au badilisha mtandao kwenye wallet.', 'Usisambaze mikataba ya majaribio kwenye mainnet kwa makosa: mainnet inatumia pesa halisi.'],
    },
  },
  {
    test: /nonce too low|nonce has already been used|nonce.*(low|used)/i,
    en: {
      title: 'Transaction number (nonce) is out of sync',
      explanation: 'Each transaction from your address has a counter. The wallet sent one the network thinks it already processed, often after resetting a local test network or switching accounts.',
      fix: ['In MetaMask: Settings > Advanced > Clear activity tab data (this only resets the counter, not your funds).', 'Wait a few seconds for any pending transaction to finish, then retry.'],
    },
    sw: {
      title: 'Nambari ya muamala (nonce) haijapatana',
      explanation: 'Kila muamala kutoka anwani yako una kaunta. Wallet ilituma nambari ambayo mtandao unadhani tayari imeshughulikiwa, mara nyingi baada ya kubadilisha akaunti au kuanzisha upya mtandao wa majaribio.',
      fix: ['Kwenye MetaMask: Settings > Advanced > Clear activity tab data (inaweka upya kaunta tu, si pesa zako).', 'Subiri sekunde chache muamala unaosubiri ukamilike, kisha jaribu tena.'],
    },
  },
  {
    test: /replacement transaction underpriced|already known|transaction underpriced/i,
    en: {
      title: 'A similar transaction is already waiting',
      explanation: 'The network already has a pending transaction from you with the same number and your new one pays too little to replace it.',
      fix: ['Wait for the pending transaction to confirm.', 'Or speed it up / cancel it from your wallet activity list.'],
    },
    sw: {
      title: 'Muamala unaofanana tayari unasubiri',
      explanation: 'Mtandao tayari una muamala wako unaosubiri wenye nambari ile ile, na mpya unalipa kidogo mno kuuchukua nafasi.',
      fix: ['Subiri muamala unaosubiri uthibitishwe.', 'Au uharakishe / ughairi kutoka kwenye orodha ya shughuli za wallet.'],
    },
  },
  {
    test: /out of gas|gas required exceeds|intrinsic gas too low|gas limit/i,
    en: {
      title: 'The transaction ran out of gas',
      explanation: 'The gas limit was too low for the work the contract had to do, so the network stopped it and the fee for the work done is lost.',
      fix: ['Retry and let the wallet estimate gas automatically.', 'Large loops or big arrays in a contract can use a lot of gas: try smaller inputs.'],
    },
    sw: {
      title: 'Muamala ulikosa gesi ya kutosha',
      explanation: 'Kikomo cha gesi kilikuwa kidogo mno kwa kazi ambayo mkataba ulipaswa kufanya, kwa hiyo mtandao uliusimamisha.',
      fix: ['Jaribu tena na uache wallet ikadirie gesi yenyewe.', 'Vitanzi virefu au safu kubwa hutumia gesi nyingi: jaribu data ndogo.'],
    },
  },
  {
    test: /UNPREDICTABLE_GAS_LIMIT|cannot estimate gas|gas estimation failed/i,
    en: {
      title: 'The network could not estimate gas, which usually means the call would fail',
      explanation: 'Before sending, the app simulates the call. The simulation failed, so the real transaction would almost certainly revert too.',
      fix: ['Check the inputs: addresses, amounts and any value you are sending.', 'Check the contract rules (for example "only the owner" or "must send exactly X").', 'Paste the full error here for a more specific explanation.'],
    },
    sw: {
      title: 'Mtandao haukuweza kukadiria gesi, kwa kawaida ina maana wito ungeshindwa',
      explanation: 'Kabla ya kutuma, programu hujaribu wito. Jaribio lilishindwa, kwa hiyo muamala halisi karibu hakika ungerudishwa pia.',
      fix: ['Angalia ingizo: anwani, kiasi na thamani unayotuma.', 'Angalia sheria za mkataba (mfano "mmiliki tu" au "lazima utume kiasi kamili").', 'Bandika kosa kamili hapa upate maelezo mahususi zaidi.'],
    },
  },
  {
    test: /invalid address|bad address checksum|address.*(invalid|checksum)/i,
    en: {
      title: 'That is not a valid address',
      explanation: 'Addresses on Avalanche C-Chain start with 0x and have 40 more hexadecimal characters. A typo or a mixed-case checksum mistake makes it invalid.',
      fix: ['Copy the address again from the wallet instead of typing it.', 'Do not use the X-Chain or P-Chain style addresses (starting with avax1 or X-/P-) for contract calls.'],
    },
    sw: {
      title: 'Anwani hiyo si sahihi',
      explanation: 'Anwani za Avalanche C-Chain huanza na 0x kisha herufi 40 za hexadecimal. Kosa la kuandika au herufi kubwa/ndogo zisizo sahihi huifanya kuwa batili.',
      fix: ['Nakili anwani tena kutoka kwenye wallet badala ya kuiandika.', 'Usitumie anwani za mtindo wa X-Chain au P-Chain (zinazoanza na avax1 au X-/P-) kwa miito ya mkataba.'],
    },
  },
  {
    test: /max code size|contract code size|code size exceeds/i,
    en: {
      title: 'The contract is too big to deploy',
      explanation: 'EVM chains limit a contract to about 24 KB of code. Yours is larger.',
      fix: ['Split the logic across several smaller contracts.', 'Remove unused functions and long revert strings (custom errors are smaller).'],
    },
    sw: {
      title: 'Mkataba ni mkubwa mno kusambazwa',
      explanation: 'Mitandao ya EVM inaweka kikomo cha takriban KB 24 za msimbo kwa mkataba. Wako ni mkubwa zaidi.',
      fix: ['Gawanya mantiki katika mikataba kadhaa midogo.', 'Ondoa kazi zisizotumika na ujumbe mrefu wa revert (custom errors ni ndogo zaidi).'],
    },
  },
  {
    test: /429|rate limit|too many requests/i,
    en: {
      title: 'The public RPC is rate-limiting you',
      explanation: 'The free public node limits how many requests one user can make per minute.',
      fix: ['Wait a minute and retry.', 'For heavier use, get a Data API key or run your own node (see the Builder Console).'],
    },
    sw: {
      title: 'RPC ya umma inakuwekea kikomo cha maombi',
      explanation: 'Node ya umma ya bure ina kikomo cha maombi kwa dakika kwa kila mtumiaji.',
      fix: ['Subiri dakika moja kisha jaribu tena.', 'Kwa matumizi makubwa, pata Data API key au endesha node yako mwenyewe (angalia Builder Console).'],
    },
  },
  {
    test: /execution reverted|reverted|revert/i,
    en: {
      title: 'The contract rejected the call (revert)',
      explanation: 'The contract ran a check (a require or custom error) that failed, so it undid everything. The message or error name after "reverted" tells you which rule was broken.',
      fix: ['Read the reason after "reverted" or the custom error name, then look for it in the source code.', 'Common causes: you are not the owner or an allowed user, the wrong amount of AVAX was sent, or the action already happened.', 'Paste the full error plus the contract source here for a specific fix.'],
    },
    sw: {
      title: 'Mkataba ulikataa wito (revert)',
      explanation: 'Mkataba ulifanya ukaguzi (require au custom error) uliofeli, kwa hiyo ulifuta kila kitu. Ujumbe au jina la kosa baada ya "reverted" linaonyesha sheria iliyovunjwa.',
      fix: ['Soma sababu baada ya "reverted" au jina la custom error, kisha litafute kwenye msimbo.', 'Sababu za kawaida: wewe si mmiliki au mtumiaji aliyeruhusiwa, kiasi kisicho sahihi cha AVAX kilitumwa, au kitendo kilishafanyika.', 'Bandika kosa kamili pamoja na msimbo wa mkataba hapa upate suluhisho mahususi.'],
    },
  },
];

export function explainWithRules(text: string, language: Language = 'en'): ExplainResponse | null {
  const rule = RULES.find((r) => r.test.test(text));
  if (!rule) return null;
  const content = rule[language] ?? rule.en;
  return { ...content, source: 'rules' };
}

export function genericExplanation(language: Language = 'en'): ExplainResponse {
  if (language === 'sw') {
    return {
      title: 'Sijatambua kosa hili',
      explanation: 'Hii si miongoni mwa makosa ya kawaida ninayoyatambua bila AI. Weka GEMINI_API_KEY kwenye faili la .env ili upate maelezo kamili.',
      fix: ['Bandika kosa kamili (si mstari wa kwanza tu).', 'Ongeza msimbo wa mkataba ukiwa nao.'],
      source: 'rules',
    };
  }
  return {
    title: "I don't recognise this error yet",
    explanation: 'This is not one of the common errors I can explain without AI. Add a GEMINI_API_KEY to your .env file for a full explanation.',
    fix: ['Paste the whole error, not just the first line.', 'Add the contract source if you have it.'],
    source: 'rules',
  };
}
