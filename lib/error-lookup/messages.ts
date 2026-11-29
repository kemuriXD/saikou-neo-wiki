export type App = 'tv' | 'phone';

export type AppMessage = {
  /** The message's string resource name in each app that shows it. */
  ids: Partial<Record<App, string>>;
  /**
   * The message exactly as the app shows it, apostrophes included. A word in
   * braces, such as {show}, marks a part the app fills in.
   */
  message: string;
  /** What happened, in a sentence or two. */
  meaning: string;
  /** What the reader can do next. */
  action: string;
};

export type MessageGroup = { title: string; messages: AppMessage[] };

/**
 * Error messages from the TV and phone apps, grouped by where they show up.
 * To add one, copy the text from the app's strings.xml and keep it as is. The test in messages.test.ts compares this list with the app when
 * SAIKOU_NEO_APP_DIR points at a copy of the app repo.
 */
export const messageGroups: MessageGroup[] = [
  {
    title: 'Home and search',
    messages: [
      {
        ids: { tv: 'home_offline_title' },
        message: 'No internet connection',
        meaning:
          'The TV isn’t online. Saikou Neo needs the internet for the catalogue and for streams.',
        action:
          'Check the TV’s Wi-Fi or cable. The app tries again by itself every 30 seconds, or open Network settings from the same screen.',
      },
      {
        ids: { tv: 'see_more_busy' },
        message: 'AniList has had a lot of requests from this TV. Wait a minute, then try again.',
        meaning:
          'AniList limits how often one device can ask it for data, and this TV hit that limit.',
        action: 'Wait a minute, then press Try again.',
      },
      {
        ids: { tv: 'anilist_no_answer' },
        message: 'AniList didn’t answer. Try again in a moment.',
        meaning: 'AniList, where the catalogue comes from, didn’t reply in time.',
        action: 'Try again in a moment. If it keeps happening, AniList may be down for a while.',
      },
      {
        ids: { tv: 'details_failed' },
        message: "Couldn't load this anime.",
        meaning: 'The details page couldn’t get this anime’s information from AniList.',
        action: 'Check the TV’s connection, go back and open the anime again.',
      },
      {
        ids: { tv: 'search_failed' },
        message: 'Couldn’t search',
        meaning: 'The search didn’t reach AniList, or AniList was busy.',
        action: 'Check the TV’s Wi-Fi or cable, wait a minute, then search again.',
      },
    ],
  },
  {
    title: 'Signing in and pairing',
    messages: [
      {
        ids: { tv: 'sign_in_expired_title' },
        message: 'This code has expired',
        meaning: 'Sign-in codes last 10 minutes, and this one ran out before the phone finished.',
        action: 'Get a new code on the TV, then scan it or type it on your phone.',
      },
      {
        ids: { tv: 'sign_in_stopped_title' },
        message: 'Pairing stopped',
        meaning:
          'Pairing ended before the phone sent anything. It may have been stopped on the phone, or too many tries didn’t finish.',
        action: 'Get a new code on the TV and pair again.',
      },
      {
        ids: { tv: 'sign_in_no_network_title' },
        message: 'Can’t sign in yet',
        meaning: 'The TV isn’t on a network, so it can’t pair with your phone.',
        action: 'Connect the TV to Wi-Fi or a cable, on the same network as your phone.',
      },
      {
        ids: { tv: 'sign_in_note_refused' },
        message: 'AniList didn’t accept the account.',
        meaning: 'AniList turned down the sign-in your phone sent to the TV.',
        action: 'Sign in to AniList again on the phone, then pair the TV with a new code.',
      },
      {
        ids: { phone: 'sign_in_no_network' },
        message: "Couldn't reach AniList",
        meaning: 'The phone looks offline, so the sign-in didn’t reach AniList. Nothing was saved.',
        action: 'Check Wi-Fi or mobile data, then start the sign-in again from the top.',
      },
      {
        ids: { phone: 'sign_in_expired' },
        message: 'The sign-in timed out',
        meaning: 'The AniList page was open for more than 10 minutes.',
        action: 'Try again and finish the sign-in in one go.',
      },
      {
        ids: { phone: 'sign_in_failed' },
        message: "AniList didn't accept the sign-in",
        meaning: 'AniList turned down the sign-in from the phone.',
        action:
          'Try again. If it keeps happening, sign out of AniList in your phone’s browser, sign back in, then try once more.',
      },
      {
        ids: { phone: 'sign_in_not_saved' },
        message: "Couldn't finish signing in",
        meaning: 'AniList accepted you, but the phone couldn’t keep the sign-in.',
        action: 'Try again. Restart the phone if it keeps happening.',
      },
      {
        ids: { phone: 'pair_unreachable' },
        message: 'Couldn’t reach the TV',
        meaning: 'The phone couldn’t connect to the TV it was pairing with.',
        action:
          'Check the phone and TV are on the same Wi-Fi, and the TV is still showing its code. Then try again.',
      },
      {
        ids: { phone: 'pair_stopped_refused' },
        message: 'The TV couldn’t sign in',
        meaning: 'AniList didn’t accept your account on the TV.',
        action: 'Sign in to AniList again on the phone, then pair the TV.',
      },
    ],
  },
  {
    title: 'Adding and updating sources',
    messages: [
      {
        ids: { tv: 'sources_error_code', phone: 'send_error_code' },
        message: 'No source has that code. Check it and try again.',
        meaning: 'The code you typed doesn’t belong to any source.',
        action: 'Check the code for typos and type it again.',
      },
      {
        ids: { tv: 'sources_error_not_secure' },
        message: "That link isn't secure. Use one that starts with https://.",
        meaning: 'Saikou Neo only adds sources from secure links.',
        action: 'Use the https:// version of the link.',
      },
      {
        ids: { tv: 'sources_error_not_a_source' },
        message: "Couldn't get a source from that link. Check it and try again.",
        meaning: 'The link worked, but what it points to isn’t a source.',
        action: 'Check you copied the whole link, then try again.',
      },
      {
        ids: { phone: 'send_error_not_a_source' },
        message: 'This link isn’t a source or a list of sources.',
        meaning: 'The link worked, but what it points to isn’t a source or a list of sources.',
        action: 'Check you copied the whole link, then try again.',
      },
      {
        ids: { tv: 'sources_error_broken_list' },
        message: "Couldn't read the list at that link. Check it and try again.",
        meaning: 'The link points to a list of sources, but the list couldn’t be read.',
        action: 'Check the link and try again. If it still fails, the list itself may be broken.',
      },
      {
        ids: { tv: 'sources_error_nothing_in_list' },
        message: 'None of the sources in that list work with this version of the app.',
        meaning: 'Every source in the list was built for a different version of Saikou Neo.',
        action: 'Update the app, or wait for the list to offer sources for your version.',
      },
      {
        ids: { tv: 'sources_failed' },
        message: "Couldn't add this source. Try again.",
        meaning: 'The source didn’t install.',
        action: 'Try again. Check the TV’s connection if it keeps failing.',
      },
      {
        ids: { tv: 'from_phone_not_downloaded' },
        message: "Couldn't download it",
        meaning: 'The TV couldn’t download a source your phone sent.',
        action: 'Check the TV’s connection, then send the source from your phone again.',
      },
      {
        ids: { tv: 'sources_does_not_work' },
        message: "Doesn't work with this version of the app",
        meaning: 'This source was built for a different version of Saikou Neo.',
        action: 'Update the app or the source. Your other sources still work.',
      },
      {
        ids: { tv: 'sources_update_failed' },
        message: "Didn't update. Still on {version}",
        meaning: 'The update didn’t install, so the source stays on the version it had.',
        action: 'Try the update again later. The source still works on its old version.',
      },
      {
        ids: { tv: 'checks_title_failed' },
        message: 'This source failed',
        meaning:
          'A check of the source didn’t get through every step. Its site may be having trouble.',
        action: 'Try the check again later. Other sources still work.',
      },
    ],
  },
  {
    title: 'Finding streams and playing',
    messages: [
      {
        ids: { tv: 'streams_no_sources_title' },
        message: 'No sources installed yet',
        meaning:
          'Saikou Neo doesn’t come with video sources, so there is nothing to play from yet.',
        action: 'Add a source with a link or code in Settings > Sources.',
      },
      {
        ids: { tv: 'streams_no_servers' },
        message: 'No servers for this episode',
        meaning: 'The source found the episode but had no servers to play it from.',
        action: 'Pick another source on the left.',
      },
      {
        ids: { tv: 'streams_no_answer' },
        message: 'Didn’t answer in {seconds} s',
        meaning: 'The source took too long to reply.',
        action: 'Press Retry to ask it again, or pick another source.',
      },
      {
        ids: { tv: 'streams_not_found' },
        message: 'Couldn’t find {show}. Try another source.',
        meaning: 'The source doesn’t seem to have this show.',
        action: 'Pick another source on the left.',
      },
      {
        ids: { tv: 'streams_blocked' },
        message: 'The site blocked the request',
        meaning: 'The source’s site refused to answer the TV.',
        action: 'Pick another source, or try this one again later.',
      },
      {
        ids: { tv: 'streams_rate_limited' },
        message: 'Too many requests. Try again later',
        meaning: 'The source’s site has had too many requests from this TV for now.',
        action: 'Wait a while before trying this source again, or pick another one.',
      },
      {
        ids: { tv: 'streams_source_down' },
        message: 'The site isn’t working right now',
        meaning: 'The source’s site is having trouble.',
        action: 'Pick another source, or try this one again later.',
      },
      {
        ids: { tv: 'streams_offline' },
        message: 'This TV isn’t online. Check its Wi-Fi or cable',
        meaning: 'The TV lost its internet connection while asking for streams.',
        action: 'Check the TV’s Wi-Fi or cable, then press Retry.',
      },
      {
        ids: { tv: 'streams_wont_start' },
        message: 'This source wouldn’t start',
        meaning: 'The source failed to load on this TV.',
        action: 'Pick another source, or look for an update to this one in Settings > Sources.',
      },
      {
        ids: { tv: 'streams_link_expired' },
        message: 'The link stopped working',
        meaning: 'The video link the source gave out has expired.',
        action: 'Press Retry to get a fresh link, or pick another source.',
      },
      {
        ids: { tv: 'streams_nothing_plays' },
        message: 'No source could play this episode',
        meaning: 'Every installed source failed for this episode.',
        action: 'Try again later, or add another source in Settings > Sources.',
      },
      {
        ids: { tv: 'player_stopped_title' },
        message: '{server} stopped answering',
        meaning: 'The server stopped sending video while you watched.',
        action: 'Choose another server, or try the same one again.',
      },
    ],
  },
  {
    title: 'Reports',
    messages: [
      {
        ids: { tv: 'closed_unexpectedly_not_sent_title' },
        message: 'The report didn’t send',
        meaning: 'The TV couldn’t reach the internet to send the crash report.',
        action: 'Check the TV’s connection, then try again.',
      },
      {
        ids: { phone: 'phone_report_not_sent_offline' },
        message: 'Couldn’t send. Check your connection.',
        meaning: 'The phone couldn’t reach the internet to send your report.',
        action: 'Check Wi-Fi or mobile data, then try again.',
      },
      {
        ids: { tv: 'report_not_sent_daily', phone: 'report_not_sent_daily' },
        message: 'You’ve sent 10 reports today. Try again tomorrow.',
        meaning: 'There’s a limit of 10 reports a day, and you’ve reached it.',
        action: 'Send the report tomorrow.',
      },
    ],
  },
];

/** Every message, in group order. */
export const appMessages: AppMessage[] = messageGroups.flatMap((group) => group.messages);
