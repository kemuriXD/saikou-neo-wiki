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
      {
        ids: { tv: 'search_busy' },
        message: 'AniList is busy',
        meaning:
          'AniList limits how often one device can ask it for data, and this TV hit that limit while searching.',
        action: 'Wait a minute, then search again.',
      },
      {
        ids: { tv: 'see_more_failed' },
        message: 'Couldn’t load these shows',
        meaning: 'A row’s full list, opened with See more, didn’t load from AniList.',
        action: 'Press Try again. The line under the message says what went wrong.',
      },
      {
        ids: { tv: 'see_more_offline' },
        message: 'No internet connection. Check the TV’s Wi-Fi or cable, then try again.',
        meaning: 'The TV went offline while loading a row’s full list.',
        action: 'Check the TV’s Wi-Fi or cable, then press Try again.',
      },
      {
        ids: { tv: 'see_more_failed_more' },
        message: 'Couldn’t load more',
        meaning: 'The list stopped loading partway down. The shows already loaded stay.',
        action: 'Press Try again at the end of the list.',
      },
    ],
  },
  {
    title: 'Schedule',
    messages: [
      {
        ids: { tv: 'schedule_failed' },
        message: "Schedule couldn't load",
        meaning: 'The Schedule didn’t get this week’s episodes. The line under it says why.',
        action: 'Check the TV’s connection, then press Try again.',
      },
      {
        ids: { tv: 'schedule_failed_busy' },
        message: 'AnimeSchedule.net is busy. Try again in a minute.',
        meaning: 'Air times come from AnimeSchedule.net, and it has had too many requests for now.',
        action: 'Wait a minute, then press Try again.',
      },
      {
        ids: { tv: 'schedule_failed_other' },
        message: 'Something went wrong reading the schedule. Try again in a bit.',
        meaning: 'The schedule came back, but the app couldn’t read it.',
        action: 'Try again in a bit. If it keeps happening, report a bug.',
      },
      {
        ids: { tv: 'schedule_no_token' },
        message: "Schedule isn't available",
        meaning: 'This build of the app can’t read the schedule.',
        action: 'Install a build from the releases page, or update the app.',
      },
      {
        ids: { tv: 'schedule_cant_open' },
        message: "This show isn't on AniList yet, so it can't be opened.",
        meaning: 'The show is on the schedule, but AniList has no page for it yet.',
        action: 'Try again in a few days, once AniList adds it.',
      },
      {
        ids: { tv: 'schedule_cant_open_retry' },
        message: "Couldn't find this show on AniList just now. Try again in a moment.",
        meaning: 'AniList didn’t answer when the TV looked the show up.',
        action: 'Try again in a moment.',
      },
    ],
  },
  {
    title: 'Updating your AniList list',
    messages: [
      {
        ids: { tv: 'notice_sent_when_online' },
        message: 'Sent to AniList when this TV is back online',
        meaning: 'The TV is offline, so it kept your progress to send later.',
        action: 'Nothing. It goes to AniList once the TV is online again.',
      },
      {
        ids: { tv: 'notice_couldnt_undo' },
        message: "Couldn't undo {show}",
        meaning: 'Undo didn’t reach AniList, or the show changed on AniList since.',
        action: 'Open the show’s Details and set your list or episode there.',
      },
      {
        ids: { tv: 'notice_not_marked_watched' },
        message: '{show} · episode {episode} not marked watched',
        meaning:
          'AniList didn’t take the mark from Details, so the episode list went back. AniList changed since, or can’t be reached.',
        action: 'Check the TV’s connection, then hold OK on the episode again.',
      },
      {
        ids: { tv: 'notice_not_marked_unwatched' },
        message: '{show} · episode {episode} not marked unwatched',
        meaning:
          'AniList didn’t take the change from Details, so the episode list went back. AniList changed since, or can’t be reached.',
        action: 'Check the TV’s connection, then hold OK on the episode again.',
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
      {
        ids: { tv: 'sign_in_note_unreachable' },
        message: 'Couldn’t reach AniList.',
        meaning: 'The TV couldn’t reach AniList to finish signing in.',
        action: 'Check the TV’s connection, then get a new code and pair again.',
      },
      {
        ids: { tv: 'sign_in_note_lost' },
        message: 'Lost the connection to your phone.',
        meaning:
          'The TV and phone stopped reaching each other partway through. The phone may have left the Wi-Fi or closed the app.',
        action: 'Keep both on the same Wi-Fi with the app open, then get a new code and try again.',
      },
      {
        ids: { tv: 'sign_in_note_too_long' },
        message: 'Your phone took too long.',
        meaning: 'The phone didn’t finish its part of pairing in time.',
        action:
          'Get a new code, then check the numbers and tap It matches on the phone straight away.',
      },
      {
        ids: { phone: 'pair_stopped_cancelled' },
        message: 'Cancelled on the TV',
        meaning: 'Pairing was cancelled on the TV, so nothing was sent.',
        action: 'Choose Sign in on the TV to get a new code.',
      },
      {
        ids: { phone: 'pair_stopped_timed_out' },
        message: 'The TV stopped waiting',
        meaning: 'The codes weren’t checked in time.',
        action: 'The TV still shows its code, so you can try again.',
      },
      {
        ids: { phone: 'pair_camera_off' },
        message: 'Camera access is off',
        meaning:
          'Saikou Neo isn’t allowed to use the phone’s camera, so it can’t scan the TV’s code.',
        action:
          'Tap Open settings and allow the camera, or type the 6-character code shown under the QR code on the TV.',
      },
      {
        ids: { phone: 'no_browser' },
        message: "There's no browser on this phone to open anilist.co.",
        meaning: 'Signing in happens on anilist.co, and the phone has no browser to open it.',
        action: 'Install or turn on a web browser, then try again.',
      },
      {
        ids: { phone: 'sign_in_session_ended' },
        message: "You've been signed out",
        meaning:
          'AniList stopped accepting this phone’s sign-in. This happens after a while, or when you change your password.',
        action: 'Sign in again to carry on.',
      },
      {
        ids: { phone: 'sign_in_not_set_up' },
        message: "Sign-in isn't set up in this build",
        meaning: 'This build of the app has no AniList client ID, so it can’t sign in.',
        action: 'Install a build from the releases page.',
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
        ids: { tv: 'sources_error_not_secure', phone: 'send_error_not_secure' },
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
        ids: { tv: 'sources_error_broken_list', phone: 'send_error_broken_list' },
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
        ids: { tv: 'sources_does_not_work', phone: 'send_does_not_work' },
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
      {
        ids: { tv: 'checks_not_found' },
        message: 'Couldn’t find a test episode',
        meaning: 'The check couldn’t find the episode it tests with on the source’s site.',
        action: 'Try the check again later. The source may still play other shows.',
      },
      {
        ids: { tv: 'sources_cant_use' },
        message: "Can't use this source",
        meaning:
          'The source and this version of Saikou Neo don’t fit together. The text under it says whether the app or the source is too old.',
        action:
          'Update the app or get a newer version of the source, as it says, then add it again.',
      },
      {
        ids: { tv: 'sources_needs_newer_app', phone: 'send_needs_newer_app' },
        message: 'Needs a newer version of the app',
        meaning: 'This source in the list was built for a newer Saikou Neo than yours.',
        action: 'Update the app, then add the source again.',
      },
      {
        ids: { tv: 'sources_needs_newer_source', phone: 'send_needs_newer_source' },
        message: 'Built for an older version of the app',
        meaning: 'This source in the list is too old for your version of Saikou Neo.',
        action: 'Get a newer version of the source, or a list that has one.',
      },
      {
        ids: { tv: 'sources_update_newer_app' },
        message: 'Version {installed} · {version} needs a newer app',
        meaning: 'An update for the source is out, but it needs a newer Saikou Neo.',
        action: 'Update the app. The source keeps working on the version you have.',
      },
      {
        ids: { tv: 'sources_update_no_list' },
        message: 'No updates: add it again from its list',
        meaning:
          'The TV doesn’t know which list this source came from, so it can’t look for updates.',
        action: 'Add it again from its list, with its box ticked, to get updates.',
      },
      {
        ids: { tv: 'sources_error_all_installed' },
        message: 'You already have every source in that list.',
        meaning: 'Every source the link offers is already on this TV.',
        action: 'Nothing to do. Updates show up in Settings > Sources.',
      },
      {
        ids: { phone: 'send_nothing_fits' },
        message:
          'Nothing in this list can be added. Every source is installed or needs a newer version of the app.',
        meaning: 'The list has nothing new the TV can use.',
        action: 'Update the app on the TV if a source needs it, or try another list.',
      },
      {
        ids: { tv: 'from_phone_nothing_to_install' },
        message:
          'Nothing your phone sent can be installed here. Each is already installed or built for another version of the app.',
        meaning: 'The phone sent sources, but none of them can go on this TV.',
        action: 'Update the app, or send a different source.',
      },
      {
        ids: { tv: 'from_phone_not_the_source' },
        message: "Its file isn't the source the list names",
        meaning:
          'The file that downloaded doesn’t match the source the list says it is, so it wasn’t installed.',
        action: 'Try again later. If it keeps happening, the list itself may be wrong.',
      },
      {
        ids: { tv: 'from_phone_stopped_title' },
        message: 'Add from my phone stopped',
        meaning: 'Nothing came from your phone. The line under it says why.',
        action: 'Get a new code on the TV and scan it again.',
      },
      {
        ids: { tv: 'from_phone_no_network_title' },
        message: 'Can’t reach your phone yet',
        meaning: 'The TV isn’t on a network, so it can’t connect to your phone.',
        action: 'Connect the TV to the same Wi-Fi as your phone.',
      },
      {
        ids: { tv: 'from_phone_note_couldnt_use' },
        message: 'This TV couldn’t use what your phone sent.',
        meaning: 'What arrived from the phone wasn’t something the TV could read.',
        action: 'Update the app on both, then send the sources again.',
      },
      {
        ids: { tv: 'from_phone_note_no_match' },
        message: 'Your phone said the codes don’t match. Nothing was sent.',
        meaning:
          'Someone tapped It doesn’t match on the phone. Someone else may have been connecting.',
        action: 'Get a new code on the TV and check the numbers carefully before you confirm.',
      },
      {
        ids: { phone: 'send_no_match' },
        message: 'The codes don’t match',
        meaning:
          'The numbers on the phone and the TV were different. Someone else may be connecting, so nothing was sent.',
        action: 'Scan the code on the TV again and check it before you tap It matches.',
      },
      {
        ids: { phone: 'send_no_match_tv' },
        message: '{tv} says the codes don’t match',
        meaning: 'The TV was told the numbers didn’t match. Someone else may be connecting.',
        action:
          'Open Add from my phone on the TV again and check the code before you tap It matches.',
      },
      {
        ids: { phone: 'send_lost' },
        message: 'Lost the connection to {tv}',
        meaning: 'The phone and the TV stopped reaching each other.',
        action: 'Open Add from my phone on the TV again, then scan its new code.',
      },
      {
        ids: { phone: 'send_stopped_tv' },
        message: 'Stopped on {tv}',
        meaning: 'Add from my phone was closed on the TV.',
        action: 'Open Add from my phone on the TV again to send sources.',
      },
      {
        ids: { phone: 'send_timed_out' },
        message: '{tv} stopped waiting',
        meaning: 'Nothing was sent in time.',
        action: 'The TV still shows its code, so you can scan it again.',
      },
      {
        ids: { phone: 'send_refused' },
        message: '{tv} didn’t take the sources',
        meaning: 'The TV checked what the phone sent and turned it down, so nothing will install.',
        action: 'Scan the TV’s code again and try another link.',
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
        ids: { tv: 'streams_rate_limited_seconds' },
        message: 'Too many requests. Try again in {seconds} s',
        meaning:
          'The source’s site has had too many requests from this TV, and said when to come back.',
        action: 'Wait that long before trying this source again, or pick another one.',
      },
      {
        ids: { tv: 'streams_rate_limited_minutes' },
        message: 'Too many requests. Try again in {minutes} min',
        meaning:
          'The source’s site has had too many requests from this TV, and said when to come back.',
        action: 'Wait that long before trying this source again, or pick another one.',
      },
      {
        ids: { tv: 'streams_missing_title' },
        message: 'No {edition} yet for episode {episode}',
        meaning: 'Your sources only have the other version of this episode, sub or dub.',
        action: 'Change Sub or Dub in Settings > Playback, or wait for the version you want.',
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
        ids: {
          tv: 'closed_unexpectedly_not_sent_title',
          phone: 'phone_closed_unexpectedly_not_sent_title',
        },
        message: 'The report didn’t send',
        meaning: 'The TV or phone couldn’t reach the internet to send the report.',
        action: 'Check its connection, then press Try again. On the TV, what you picked is kept.',
      },
      {
        ids: { tv: 'closed_unexpectedly_title', phone: 'phone_closed_unexpectedly_title' },
        message: 'Saikou Neo closed unexpectedly',
        meaning: 'The app crashed or stopped responding the last time it ran.',
        action:
          'Choose Send report to help fix it, or Not now. See the crash reports page for what a report holds.',
      },
      {
        ids: { tv: 'report_not_sent_minute', phone: 'report_not_sent_minute' },
        message: 'Wait a minute before sending another.',
        meaning: 'You can send one report a minute.',
        action: 'Wait a minute, then press Try again.',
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
