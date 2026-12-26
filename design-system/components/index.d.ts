// Purrimer components. Mounted from window.Purrimer; documentation only, not type-checked.
import type { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes, ReactElement, HTMLAttributes, CSSProperties, RefObject } from "react";

// Every 16px Octicon from @primer/octicons 19.15.0.
export type IconName =
  | "accessibility" | "accessibility-inset" | "ai-model" | "alert" | "alert-fill" | "apps" | "archive" | "arrow-both"
  | "arrow-down" | "arrow-down-left" | "arrow-down-right" | "arrow-left" | "arrow-right" | "arrow-switch" | "arrow-up" | "arrow-up-left"
  | "arrow-up-right" | "beaker" | "bell" | "bell-fill" | "bell-slash" | "blocked" | "bold" | "book"
  | "bookmark" | "bookmark-filled" | "bookmark-slash" | "bookmark-slash-fill" | "briefcase" | "broadcast" | "browser" | "bug"
  | "cache" | "calendar" | "check" | "check-circle" | "check-circle-fill" | "checkbox" | "checklist" | "chevron-down"
  | "chevron-left" | "chevron-right" | "chevron-up" | "circle" | "circle-slash" | "clock" | "clock-fill" | "cloud"
  | "cloud-offline" | "code" | "code-of-conduct" | "code-review" | "code-square" | "codescan" | "codescan-checkmark" | "codespaces"
  | "columns" | "command-palette" | "comment" | "comment-discussion" | "container" | "copilot" | "copilot-error" | "copilot-warning"
  | "copy" | "cpu" | "credit-card" | "cross-reference" | "dash" | "database" | "dependabot" | "desktop-download"
  | "device-camera" | "device-camera-video" | "device-desktop" | "device-mobile" | "devices" | "diamond" | "diff" | "diff-added"
  | "diff-ignored" | "diff-modified" | "diff-removed" | "diff-renamed" | "discussion-closed" | "discussion-duplicate" | "discussion-outdated" | "dot"
  | "dot-fill" | "download" | "duplicate" | "ellipsis" | "eye" | "eye-closed" | "feed-discussion" | "feed-forked"
  | "feed-heart" | "feed-issue-closed" | "feed-issue-draft" | "feed-issue-open" | "feed-issue-reopen" | "feed-merged" | "feed-person" | "feed-plus"
  | "feed-public" | "feed-pull-request-closed" | "feed-pull-request-draft" | "feed-pull-request-open" | "feed-repo" | "feed-rocket" | "feed-star" | "feed-tag"
  | "feed-trophy" | "file" | "file-added" | "file-badge" | "file-binary" | "file-code" | "file-diff" | "file-directory"
  | "file-directory-fill" | "file-directory-open-fill" | "file-directory-symlink" | "file-media" | "file-moved" | "file-removed" | "file-submodule" | "file-symlink-file"
  | "file-zip" | "filter" | "filter-remove" | "fiscal-host" | "flame" | "fold" | "fold-down" | "fold-up"
  | "gear" | "gift" | "git-branch" | "git-commit" | "git-compare" | "git-merge" | "git-merge-queue" | "git-pull-request"
  | "git-pull-request-closed" | "git-pull-request-draft" | "globe" | "goal" | "grabber" | "graph" | "hash" | "heading"
  | "heart" | "heart-fill" | "history" | "home" | "home-fill" | "horizontal-rule" | "hourglass" | "hubot"
  | "id-badge" | "image" | "inbox" | "infinity" | "info" | "issue-closed" | "issue-draft" | "issue-opened"
  | "issue-reopened" | "issue-tracked-by" | "issue-tracks" | "italic" | "iterations" | "kebab-horizontal" | "key" | "key-asterisk"
  | "law" | "light-bulb" | "link" | "link-external" | "list-ordered" | "list-unordered" | "location" | "lock"
  | "log" | "logo-gist" | "logo-github" | "mail" | "mark-github" | "markdown" | "megaphone" | "mention"
  | "meter" | "milestone" | "mirror" | "moon" | "mortar-board" | "move-to-bottom" | "move-to-end" | "move-to-start"
  | "move-to-top" | "multi-select" | "mute" | "no-entry" | "north-star" | "note" | "number" | "organization"
  | "package" | "package-dependencies" | "package-dependents" | "paintbrush" | "paper-airplane" | "paperclip" | "passkey-fill" | "paste"
  | "pencil" | "people" | "person" | "person-add" | "person-fill" | "pin" | "pin-slash" | "pivot-column"
  | "play" | "plug" | "plus" | "plus-circle" | "project" | "project-roadmap" | "project-symlink" | "project-template"
  | "pulse" | "question" | "quote" | "read" | "redo" | "rel-file-path" | "reply" | "repo"
  | "repo-clone" | "repo-deleted" | "repo-forked" | "repo-locked" | "repo-pull" | "repo-push" | "repo-template" | "report"
  | "rocket" | "rows" | "rss" | "ruby" | "screen-full" | "screen-normal" | "search" | "server"
  | "share" | "share-android" | "shield" | "shield-check" | "shield-lock" | "shield-slash" | "shield-x" | "sidebar-collapse"
  | "sidebar-expand" | "sign-in" | "sign-out" | "single-select" | "skip" | "skip-fill" | "sliders" | "smiley"
  | "sort-asc" | "sort-desc" | "sparkle-fill" | "sparkles-fill" | "sponsor-tiers" | "square" | "square-circle" | "square-fill"
  | "squirrel" | "stack" | "star" | "star-fill" | "stop" | "stopwatch" | "strikethrough" | "sun"
  | "sync" | "tab" | "tab-external" | "table" | "tag" | "tasklist" | "telescope" | "telescope-fill"
  | "terminal" | "three-bars" | "thumbsdown" | "thumbsup" | "tools" | "tracked-by-closed-completed" | "tracked-by-closed-not-planned" | "trash"
  | "triangle-down" | "triangle-left" | "triangle-right" | "triangle-up" | "trophy" | "typography" | "undo" | "unfold"
  | "unlink" | "unlock" | "unmute" | "unread" | "unverified" | "upload" | "verified" | "versions"
  | "video" | "webhook" | "workflow" | "x" | "x-circle" | "x-circle-fill" | "zap" | "zoom-in"
  | "zoom-out";

// An Octicon name or any element.
export type Visual = IconName | ReactElement;

export type Role = "accent" | "success" | "attention" | "severe" | "danger" | "done" | "info";

export interface IconProps {
  name: IconName;
  size?: 16 | 24 | number;
  "aria-label"?: string;
  className?: string;
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "invisible" | "danger";
  size?: "small" | "medium" | "large";
  block?: boolean;
  leadingVisual?: Visual;
  trailingVisual?: Visual;
  count?: number | string;
  children: ReactNode;
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: Visual;
  "aria-label": string;
  variant?: "default" | "primary" | "invisible" | "danger";
  size?: "small" | "medium" | "large";
}

export interface ActionListItem {
  label?: ReactNode;
  description?: ReactNode;
  leadingVisual?: Visual;
  trailingVisual?: Visual | string | ReactNode;
  current?: boolean;
  selected?: boolean;
  variant?: "default" | "danger";
  disabled?: boolean;
  onSelect?: () => void;
  group?: string;
  divider?: boolean;
}

export interface ActionListProps {
  items: ActionListItem[];
  "aria-label"?: string;
  role?: string;
  onSelect?: (item: ActionListItem, index: number) => void;
  className?: string;
}

export interface ActionMenuProps {
  label: string;
  icon?: Visual;
  variant?: ButtonProps["variant"];
  items: ActionListItem[];
  onSelect?: (item: ActionListItem, index: number) => void;
  closeOnSelect?: boolean;
  defaultOpen?: boolean;
  // Touch design: an ActionSheet (default), or an opt-in HoldMenu on the button for two to six iconed items.
  touchMenu?: "sheet" | "hold";
  density?: Density;
}

export interface UnderlineNavProps {
  "aria-label": string;
  items: { label: string; href?: string; icon?: Visual; count?: number | string; current?: boolean; onClick?: () => void }[];
}

export interface SegmentedControlProps {
  "aria-label": string;
  items: (string | { label: string; icon?: Visual; iconOnly?: boolean })[];
  selectedIndex?: number;
  defaultSelectedIndex?: number;
  onChange?: (index: number) => void;
  size?: "small" | "medium";
  density?: Density;
}

export interface TabsProps {
  "aria-label": string;
  // icon and count show in the touch design.
  tabs: { label: string; content?: ReactNode; icon?: Visual; count?: number | string }[];
  defaultIndex?: number;
  // Controlled index (touch design).
  index?: number;
  onChange?: (index: number) => void;
  // Fixed pager height (touch design); by default the tallest panel sets it.
  height?: number | string;
  density?: Density;
}

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label: string;
  caption?: ReactNode;
  validationStatus?: "error" | "success";
  validationMessage?: ReactNode;
  leadingVisual?: Visual;
  size?: "small" | "medium" | "large";
  // Touch design: the clear button shows while a filled field has focus; "always" keeps it, false hides it.
  clearable?: boolean | "always";
  density?: Density;
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  // Touch design: grows from rows to maxRows (default 8), unless autoGrow is false.
  maxRows?: number;
  autoGrow?: boolean;
  density?: Density;
  label: string;
  caption?: ReactNode;
  validationStatus?: "error" | "success";
  validationMessage?: ReactNode;
}

// A custom listbox (not a native select) so its open state matches ActionMenu everywhere.
export interface SelectProps {
  label?: string;
  // Required when there is no visible label.
  "aria-label"?: string;
  caption?: ReactNode;
  options?: (string | { value: string; label: ReactNode; disabled?: boolean })[];
  // <option> children are read the same way when options is not given.
  children?: ReactNode;
  value?: string;
  defaultValue?: string;
  // Event-like, so code written for a native select keeps working: event.target.value.
  onChange?: (event: { target: { value: string; name?: string }; currentTarget: { value: string; name?: string }; value: string }) => void;
  // Shown in fgColor-muted until a value is chosen; without it the first option is selected.
  placeholder?: string;
  // Renders a hidden input so the value submits with a form.
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
  // Opens on mount, for docs and previews.
  defaultOpen?: boolean;
  className?: string;
  // Touch design: a list in a sheet (default), or an opt-in wheel with a Done button for ordered values.
  picker?: "sheet" | "wheel";
  doneLabel?: string;
  density?: Density;
}

export interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode;
  caption?: ReactNode;
  indeterminate?: boolean;
}

export interface RadioProps extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode;
  caption?: ReactNode;
  name: string;
}

export interface ToggleProps {
  "aria-label"?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (next: boolean) => void;
  disabled?: boolean;
  hideStatus?: boolean;
  size?: "small" | "medium";
  // Status words in the touch design. Default "On" and "Off".
  onLabel?: string;
  offLabel?: string;
  density?: Density;
}

export interface LabelProps {
  variant?: "default" | "primary" | Role;
  size?: "small" | "large";
  children: ReactNode;
}

export interface ChipProps {
  tone?: "neutral" | Role;
  leadingVisual?: Visual;
  children: ReactNode;
}

export interface CounterLabelProps {
  variant?: "primary" | "secondary";
  children: ReactNode;
}

export interface StateLabelProps {
  status: "open" | "closed" | "merged" | "draft" | "pullOpen" | "pullClosed";
  size?: "small" | "medium";
  children: ReactNode;
}

export interface BannerProps {
  variant?: "info" | "warning" | "critical" | "success" | "upsell";
  title?: ReactNode;
  actions?: ReactNode;
  // Pass a function, or null, to show the dismiss button.
  onDismiss?: (() => void) | null;
  // Plays when the Banner appears. Default: "error" for critical, none for the rest.
  cue?: SoundCue | null;
  children: ReactNode;
}

export interface TimelineProps {
  items: ({ content: ReactNode; icon?: IconName; tone?: "accent" | "success" | "done" | "danger"; condensed?: boolean } | { break: true })[];
}

export interface AvatarProps {
  name: string;
  src?: string;
  size?: 16 | 20 | 24 | 28 | 32 | 40 | 48 | 64;
  square?: boolean;
}

export interface AvatarStackProps {
  people: (string | AvatarProps)[];
  max?: number;
  size?: AvatarProps["size"];
}

export interface CardProps {
  title?: ReactNode;
  headerVisual?: Visual;
  headerActions?: ReactNode;
  rows?: ReactNode[];
  interactive?: boolean;
  onClick?: () => void;
  children?: ReactNode;
}

export interface DialogProps {
  title: ReactNode;
  subtitle?: ReactNode;
  footer?: ReactNode;
  onClose?: () => void;
  width?: "small" | "medium" | "large";
  // Render without the backdrop, for docs and previews.
  inline?: boolean;
  children: ReactNode;
}

// Motion. Sleepy is the default kind; playful is opted into per moment with MotionScope or data-motion="playful".
export type MotionKind = "sleepy" | "playful";

// Sound. Button presses, opening and closing have no cue on purpose.
export type SoundCue =
  | "toggle-on" | "toggle-off" | "check" | "uncheck" | "segment"
  | "detent" | "end" | "armed" | "hold"
  | "pickup" | "drop" | "commit"
  | "copy" | "remove" | "undo" | "land"
  | "success" | "celebrate" | "error" | "warning" | "notify"
  | "type";

export interface SoundSettings {
  // Default true.
  enabled: boolean;
  // Typing sounds in text fields. Default false.
  typing: boolean;
  // 0 to 1. Default 0.8.
  volume: number;
}

export interface SoundOptions {
  // Decides the theme pair, the motion kind and whether data-sound="off" applies. Default: the last element touched.
  el?: Element | null;
  // People can already see the result, so Blanc and Noir stay silent.
  seen?: boolean;
  // Position from 0, for the pitch of segment and detent.
  step?: number;
}

export interface SoundApi {
  cues: SoundCue[];
  // Returns false when the cue stays silent.
  play(cue: SoundCue, opts?: SoundOptions): boolean;
  // One step on a range: end at min or max, else detent.
  step(value: number, min: number, max: number, by: number, opts?: SoundOptions): boolean;
  // Whether a theme gives the cue a sound at all: has("commit", "noir") is false.
  has(cue: SoundCue, theme: "blanc" | "noir" | "light" | "dark"): boolean;
  set(patch: Partial<SoundSettings>): SoundSettings;
  get(): SoundSettings;
  subscribe(listener: () => void): () => void;
  // Whether the last tap or key press was within ms.
  gestureWithin(ms: number): boolean;
  // Schedules a cue on any audio context, such as an OfflineAudioContext for exporting a WAV.
  render(ctx: BaseAudioContext, dest: AudioNode, pair: "ink" | "colour", kind: MotionKind, cue: SoundCue, opts: { step?: number; vary?: boolean }): AudioNode[];
}

export type EnterMotion =
  | "wake" | "rise" | "hop-down" | "slink-left" | "slink-right" | "pounce"
  | "land" | "uncurl" | "roll-over" | "unfurl" | "peek" | "open-eyes"
  | "emerge" | "tumble";

export type ExitMotion =
  | "doze" | "lie-down" | "hop-up" | "slink-out-left" | "slink-out-right" | "tuck"
  | "curl-up" | "furl" | "duck" | "close-eyes" | "slip-away" | "scamper";

export type AttentionMotion =
  | "ear-twitch" | "tail-swish" | "head-tilt" | "paw-tap" | "perk-up" | "slow-blink"
  | "hiss" | "startle" | "purr" | "knead" | "bask" | "meow"
  | "bat" | "pre-pounce";

export type FeedbackMotion =
  | "nod" | "head-shake" | "scratch" | "hop" | "warm-spot" | "heartbeat";

export type AmbientMotion =
  | "breathe" | "daydream" | "meander" | "hammock" | "firefly" | "moth"
  | "turn-around" | "chase" | "snore" | "prowl" | "yarn-roll";

export type ChoreographyMotion =
  | "dialog" | "dialog-out" | "backdrop" | "backdrop-out" | "menu" | "menu-out"
  | "toast" | "toast-out" | "sheet" | "sheet-out" | "page" | "page-out"
  | "row" | "row-out" | "tab-next" | "tab-prev" | "success" | "error"
  | "notify";

// Every keyframe animation in the catalog. Hover utilities (lift, squish, stalk, underline, chevron, highlight) are plain classes: pm-m-<name>.
export type MotionName = EnterMotion | ExitMotion | AttentionMotion | FeedbackMotion | AmbientMotion | ChoreographyMotion;

export interface MotionTiming {
  // Milliseconds or any CSS time. Defaults come from the kind's duration tokens.
  duration?: number | string;
  delay?: number | string;
  // Any CSS easing. Defaults come from the kind's easing tokens.
  easing?: string;
  // Stagger position: delay grows by duration-<kind>-stagger per step.
  index?: number;
}

export interface MotionProps extends MotionTiming, Omit<HTMLAttributes<HTMLElement>, "onAnimationEnd"> {
  name: MotionName;
  as?: keyof JSX.IntrinsicElements;
  // mount plays on mount; inView waits until scrolled into view; hover plays on hover and focus; manual plays while play is true.
  trigger?: "mount" | "inView" | "hover" | "manual";
  play?: boolean;
  // Change any value to play again.
  replay?: unknown;
  loop?: boolean;
  // Holds the first frame until false.
  paused?: boolean;
  // Drives the animation from scroll position where the browser supports animation-timeline.
  scroll?: boolean;
  // Forces a kind on this element only.
  kind?: MotionKind;
  once?: boolean;
  onDone?: (event: AnimationEvent) => void;
  onAnimationEnd?: (event: AnimationEvent) => void;
  innerRef?: RefObject<HTMLElement> | ((node: HTMLElement | null) => void);
  children?: ReactNode;
}

export interface MotionScopeProps {
  kind: MotionKind;
  // Simulates prefers-reduced-motion for everything inside: an in-app motion setting.
  reduce?: boolean;
  as?: keyof JSX.IntrinsicElements;
  // Renders with display: contents unless a className or style is given. Pass false to keep a box.
  contents?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export interface PresenceProps extends MotionTiming {
  show: boolean;
  enter?: EnterMotion | ChoreographyMotion;
  exit?: ExitMotion | ChoreographyMotion;
  // Also closes the height gap after the exit, for rows in a list.
  collapse?: boolean;
  as?: keyof JSX.IntrinsicElements;
  kind?: MotionKind;
  onExited?: () => void;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export interface StaggerProps {
  name?: EnterMotion | AttentionMotion | ChoreographyMotion;
  as?: keyof JSX.IntrinsicElements;
  itemAs?: keyof JSX.IntrinsicElements;
  // Milliseconds between items. Defaults to duration-<kind>-stagger.
  step?: number;
  start?: number;
  trigger?: "mount" | "inView";
  replay?: unknown;
  kind?: MotionKind;
  role?: string;
  className?: string;
  itemClassName?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export interface SwapProps {
  // Changing it swaps the old child out and the new child in.
  swapKey: string | number | boolean;
  // Plays when swapKey changes, such as "copy".
  cue?: SoundCue | null;
  enter?: EnterMotion;
  exit?: ExitMotion;
  duration?: number;
  as?: keyof JSX.IntrinsicElements;
  "aria-live"?: "polite" | "assertive" | "off";
  className?: string;
  children: ReactNode;
}

export interface CollapseProps {
  open: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}

export interface SpinnerProps {
  size?: "small" | "medium" | "large" | number;
  // Announced to screen readers. Defaults to "Loading".
  label?: string;
  kind?: MotionKind;
  className?: string;
  style?: CSSProperties;
}

export interface LoadingDotsProps {
  // steps: three dots stepping in turn. snooze: three bubbles drifting up, for waiting on a person.
  variant?: "steps" | "snooze";
  label?: string;
  kind?: MotionKind;
  className?: string;
  style?: CSSProperties;
}

export interface SkeletonProps {
  variant?: "text" | "block" | "circle";
  // sunbeam: a soft light sweeps across. snore: the placeholder breathes.
  effect?: "sunbeam" | "snore";
  lines?: number;
  width?: number | string;
  height?: number | string;
  className?: string;
  style?: CSSProperties;
}

export interface ProgressBarProps {
  // 0 to 100. Leave out for indeterminate.
  value?: number;
  // Plays on reaching 100. Default "success"; null for bars that fill on page load or loop.
  cue?: SoundCue | null;
  "aria-label": string;
  size?: "small" | "medium" | "large";
  tone?: "accent" | "success";
  kind?: MotionKind;
  className?: string;
  style?: CSSProperties;
}

export interface CountUpProps {
  to: number;
  from?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
  format?: (value: number) => string;
  // count: the number ticks. roll: each digit rolls like an odometer.
  mode?: "count" | "roll";
  duration?: number;
  trigger?: "mount" | "inView";
  play?: boolean;
  kind?: MotionKind;
  className?: string;
}

export interface TypewriterProps {
  text: string;
  // Milliseconds per character. Defaults to 62 sleepy, 28 playful.
  speed?: number;
  delay?: number;
  // true hides the caret when done; "always" keeps it blinking.
  caret?: boolean | "always";
  trigger?: "mount" | "inView";
  play?: boolean;
  replay?: unknown;
  kind?: MotionKind;
  as?: keyof JSX.IntrinsicElements;
  onDone?: () => void;
  className?: string;
}

export interface TextRevealProps {
  text: string;
  by?: "word" | "letter";
  // tangle: scrambled letters settle left to right.
  effect?: "reveal" | "tangle";
  name?: EnterMotion;
  step?: number;
  trigger?: "mount" | "inView";
  play?: boolean;
  replay?: unknown;
  kind?: MotionKind;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  style?: CSSProperties;
}

export type BurstVariant = "confetti" | "motes" | "ring" | "rain";

export interface BurstProps {
  // Change any value to fire. The burst comes from the wrapper's centre.
  fire?: unknown;
  // Default "celebrate". null keeps it silent.
  cue?: SoundCue | null;
  onMount?: boolean;
  // Defaults to confetti when playful and motes when sleepy.
  variant?: BurstVariant;
  count?: number;
  spread?: number;
  originX?: number;
  originY?: number;
  kind?: MotionKind;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface MotionCatalogEntry {
  name: MotionName | "lift" | "squish" | "stalk" | "underline" | "chevron" | "highlight";
  category: "enter" | "exit" | "attention" | "feedback" | "ambient" | "loading" | "choreography" | "hover";
  cat: string;
  use: string;
  sleepy: string;
  playful: string;
}

export interface MotionApi {
  catalog: MotionCatalogEntry[];
  names: string[];
  // Adds .pm-m and .pm-m-<name>; resolves when it ends. Exits keep their end state; everything else cleans up.
  play(el: Element, name: MotionName, opts?: MotionTiming & { kind?: MotionKind; keep?: boolean; timeout?: number }): Promise<Element>;
  // A burst from an element, a viewport point, or the viewport centre.
  burst(target?: Element | { x: number; y: number } | null, opts?: { variant?: BurstVariant; count?: number; spread?: number; kind?: MotionKind; colors?: string[]; cue?: SoundCue | null }): Promise<void>;
  // Measures [data-flip-key] children, runs mutate, then glides them to their new places.
  flip(container: Element, mutate: () => void | Promise<void>, opts?: { kind?: MotionKind; duration?: number; enter?: boolean }): Promise<void>;
  // A View Transition that follows the motion kind; falls back to a plain update.
  transition(update: () => void | Promise<void>, opts?: { kind?: MotionKind }): Promise<void>;
  kindOf(el: Element | null): MotionKind;
  reduced(el: Element | null): boolean;
  effectiveKind(kind: MotionKind, reduced: boolean): MotionKind | "still";
}

// Hooks, on window.Purrimer.
export declare function useMotion(): [RefObject<HTMLElement>, (name: MotionName, opts?: MotionTiming & { kind?: MotionKind; keep?: boolean }) => Promise<Element>];
export declare function useMotionKind(explicit?: MotionKind): MotionKind;
export declare function useReducedMotion(): boolean;
export declare function useInView(ref: RefObject<Element>, opts?: { once?: boolean; rootMargin?: string; threshold?: number }): boolean;
// Glides [data-flip-key] children to their new places after any render that moves them.
export declare function useFlip(ref: RefObject<Element>, opts?: { kind?: MotionKind; duration?: number; enter?: boolean }): void;
// lean-in: tilts toward the pointer (3 degrees sleepy, 10 playful).
export declare function useTilt(ref: RefObject<HTMLElement>, opts?: { max?: number; kind?: MotionKind }): void;
// curious: drifts toward the pointer (3px sleepy, 10px playful).
export declare function useMagnet(ref: RefObject<HTMLElement>, opts?: { max?: number; kind?: MotionKind }): void;
export declare function useBurst(opts?: { variant?: BurstVariant; count?: number; spread?: number; kind?: MotionKind }): [RefObject<HTMLElement>, (more?: object) => Promise<void>];
export declare const motion: MotionApi;
export declare const sound: SoundApi;
export declare function useSound(): [SoundSettings, (patch: Partial<SoundSettings>) => SoundSettings];
// Plays error when a custom field turns invalid, except while someone is typing in it. id is the control's id.
export declare function useErrorCue(status: string | undefined, id: string): void;

// Qt Widgets, ported. Each component mirrors a QWidget class; the name drops the Q.

export interface FieldBase {
  label?: string;
  // Required when there is no visible label.
  "aria-label"?: string;
  caption?: ReactNode;
  id?: string;
  className?: string;
  style?: CSSProperties;
}

// QSpinBox, and QDoubleSpinBox when decimals > 0.
export interface SpinBoxProps extends FieldBase {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  wrapping?: boolean;
  // Shown instead of the minimum value.
  specialValueText?: string;
  size?: "small" | "medium" | "large";
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  "aria-invalid"?: boolean | "true" | "false";
  density?: Density;
}

// QDateTimeEdit; mode "date" is QDateEdit and mode "time" is QTimeEdit.
export interface DateTimeEditProps extends FieldBase {
  mode?: "date" | "time" | "datetime";
  // ymd 2026-10-29, dmy 29.10.2026, mdy 10/29/2026.
  format?: "ymd" | "dmy" | "mdy";
  seconds?: boolean;
  value?: Date;
  defaultValue?: Date;
  onChange?: (value: Date) => void;
  min?: Date;
  max?: Date;
  wrapping?: boolean;
  calendarPopup?: boolean;
  firstDayOfWeek?: number;
  locale?: string;
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  readOnly?: boolean;
  // Opens the calendar on mount, for docs and previews.
  defaultOpen?: boolean;
  // Touch design: the minute wheel's step, the empty field's text and the sheet's button.
  minuteStep?: number;
  placeholder?: string;
  doneLabel?: string;
  density?: Density;
}

// QSlider.
export interface SliderProps extends FieldBase {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  onRelease?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  pageStep?: number;
  orientation?: "horizontal" | "vertical";
  tickPosition?: "none" | "above" | "below" | "both" | "left" | "right";
  tickInterval?: number;
  // Track length in px.
  length?: number;
  valueText?: (value: number) => string;
  disabled?: boolean;
  // Two thumbs: value and defaultValue become [low, high]. Always the touch design.
  range?: boolean;
  // Named detents; the thumb snaps to them and ticks as it passes. Without min and max the first and last marks are the ends. Always the touch design.
  marks?: (number | { value: number; label?: string })[];
  // Default true: the value beside the label (touch design).
  showValue?: boolean;
  density?: Density;
}

// QDial.
export interface DialProps extends FieldBase {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  pageStep?: number;
  wrapping?: boolean;
  notchesVisible?: boolean;
  notchTarget?: number;
  size?: number;
  disabled?: boolean;
}

// QScrollBar.
export interface ScrollBarProps {
  "aria-label": string;
  "aria-controls"?: string;
  orientation?: "vertical" | "horizontal";
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  pageStep?: number;
  length?: number;
  arrows?: boolean;
  disabled?: boolean;
  className?: string;
}

// QKeySequenceEdit. Values look like "Ctrl+Shift+P"; chords are separated by ", ".
export interface KeySequenceEditProps extends FieldBase {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onEditingFinished?: (value: string) => void;
  maxKeys?: 1 | 2 | 3 | 4;
  clearButton?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

// QComboBox with setEditable(true) and a QCompleter.
export interface ComboBoxProps extends FieldBase {
  options: (string | { value: string; label?: string; disabled?: boolean })[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onInputChange?: (text: string) => void;
  filterMode?: "startsWith" | "contains";
  allowCustom?: boolean;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
}

// QFontComboBox.
export interface FontComboBoxProps extends FieldBase {
  fonts?: (string | { family: string; monospace?: boolean })[];
  fontFilter?: "all" | "monospace" | "proportional";
  value?: string;
  defaultValue?: string;
  onChange?: (family: string) => void;
  name?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
}

// QCalendarWidget.
export interface CalendarWidgetProps {
  selectedDate?: Date;
  defaultSelectedDate?: Date;
  onChange?: (date: Date) => void;
  onActivated?: (date: Date) => void;
  min?: Date;
  max?: Date;
  // 0 Sunday to 6 Saturday. Defaults to 1, Monday.
  firstDayOfWeek?: number;
  showWeekNumbers?: boolean;
  gridVisible?: boolean;
  navigationBarVisible?: boolean;
  locale?: string;
  className?: string;
}

// QLCDNumber.
export interface LCDNumberProps {
  value: number | string;
  "aria-label"?: string;
  digitCount?: number;
  mode?: "dec" | "hex" | "oct" | "bin";
  segmentStyle?: "filled" | "outline" | "flat";
  smallDecimalPoint?: boolean;
  height?: number;
  onOverflow?: () => void;
  className?: string;
  style?: CSSProperties;
}

// A QAction in a QMenu.
export interface MenuItem {
  label?: ReactNode;
  icon?: Visual;
  description?: ReactNode;
  // A key sequence such as "Ctrl+S"; drawn as keycaps.
  shortcut?: string;
  checkable?: boolean;
  checked?: boolean;
  radio?: boolean;
  disabled?: boolean;
  variant?: "default" | "danger";
  trailingVisual?: Visual;
  onSelect?: (item: MenuItem) => void;
  // A submenu, one level deep.
  items?: MenuItem[];
  divider?: boolean;
  group?: string;
}

// QMenu.
export interface MenuProps {
  items: MenuItem[];
  onSelect?: (item: MenuItem, index: number) => void;
  onClose?: (reason: "outside" | "escape" | "select" | "tab") => void;
  closeOnSelect?: boolean;
  // Viewport position for a context menu.
  x?: number;
  y?: number;
  // Renders in place, for docs and previews.
  inline?: boolean;
  autoFocus?: boolean;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

// QToolButton.
export interface ToolButtonProps {
  label: ReactNode;
  icon?: Visual;
  buttonStyle?: "iconOnly" | "textOnly" | "textBesideIcon" | "textUnderIcon";
  arrow?: "up" | "down" | "left" | "right";
  checkable?: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  onToggle?: (checked: boolean) => void;
  onClick?: () => void;
  autoRaise?: boolean;
  menu?: MenuItem[];
  popupMode?: "menuButton" | "instant" | "delayed";
  onMenuSelect?: (item: MenuItem, index: number) => void;
  size?: "small" | "medium" | "large";
  toolTip?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  "aria-label"?: string;
  className?: string;
}

// QCommandLinkButton.
export interface CommandLinkButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  title: ReactNode;
  description?: ReactNode;
  icon?: Visual;
}

export type StandardButton =
  | "ok" | "open" | "save" | "saveAll" | "retry" | "ignore" | "cancel" | "close" | "abort"
  | "discard" | "apply" | "reset" | "restoreDefaults" | "help" | "yes" | "yesToAll" | "no" | "noToAll";

export type ButtonRole = "accept" | "reject" | "destructive" | "apply" | "reset" | "help" | "yes" | "no" | "action";

// QDialogButtonBox. The accepting button is always last.
export interface DialogButtonBoxProps {
  buttons?: (StandardButton | { name?: string; label: string; role?: ButtonRole; variant?: ButtonProps["variant"]; onClick?: () => void; disabled?: boolean })[];
  defaultButton?: string | null;
  onClicked?: (name: string, role: ButtonRole) => void;
  onAccepted?: (name: string) => void;
  onRejected?: (name: string) => void;
  orientation?: "horizontal" | "vertical";
  centerButtons?: boolean;
  size?: "small" | "medium" | "large";
  // Makes the default button a submit button.
  submit?: boolean;
  "aria-label"?: string;
  className?: string;
}

// QMenuBar. "&File" sets Alt+F as the mnemonic.
export interface MenuBarProps {
  menus: { label: string; items: MenuItem[]; disabled?: boolean }[];
  onSelect?: (item: MenuItem, menuIndex: number, itemIndex: number) => void;
  cornerWidget?: ReactNode;
  defaultOpenIndex?: number;
  "aria-label"?: string;
  className?: string;
}

export type ToolBarItem = (ToolButtonProps & { key?: string }) | { separator: true } | { spacer: true } | { widget: ReactNode; key?: string };

// QToolBar.
export interface ToolBarProps {
  "aria-label": string;
  items?: ToolBarItem[];
  toolButtonStyle?: ToolButtonProps["buttonStyle"];
  orientation?: "horizontal" | "vertical";
  movable?: boolean;
  floating?: boolean;
  size?: ToolButtonProps["size"];
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// QStatusBar.
export interface StatusBarProps {
  message?: ReactNode;
  permanent?: ReactNode;
  sizeGrip?: boolean;
  onResize?: (dx: number, dy: number) => void;
  onResizeStart?: () => void;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// QSizeGrip. dx and dy are measured from onResizeStart.
export interface SizeGripProps {
  onResize?: (dx: number, dy: number) => void;
  onResizeStart?: () => void;
  "aria-label"?: string;
  className?: string;
}

// QDockWidget.
export interface DockWidgetProps {
  title: ReactNode;
  icon?: Visual;
  closable?: boolean;
  floatable?: boolean;
  floating?: boolean;
  defaultFloating?: boolean;
  onFloatChanged?: (floating: boolean) => void;
  visible?: boolean;
  onVisibilityChanged?: (visible: boolean) => void;
  onClose?: () => void;
  titleBarHidden?: boolean;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// QMainWindow.
export interface MainWindowProps {
  menuBar?: ReactNode;
  toolBars?: ReactNode;
  leftDock?: ReactNode;
  rightDock?: ReactNode;
  bottomDock?: ReactNode;
  // Fractions of the window.
  leftDockSize?: number;
  rightDockSize?: number;
  bottomDockSize?: number;
  central: ReactNode;
  statusBar?: ReactNode;
  windowTitle?: ReactNode;
  windowIcon?: Visual;
  height?: number | string;
  className?: string;
  style?: CSSProperties;
}

// QMdiArea and QMdiSubWindow.
export interface MdiAreaProps {
  windows: { id?: string; title: ReactNode; icon?: Visual; content?: ReactNode; x?: number; y?: number; width?: number; height?: number; minimized?: boolean; maximized?: boolean }[];
  viewMode?: "subWindows" | "tabbed";
  // Shows Cascade and Tile buttons.
  controls?: boolean;
  height?: number;
  onSubWindowActivated?: (id: string) => void;
  onClose?: (id: string) => void;
  "aria-label"?: string;
  className?: string;
}

// QFrame.
export interface FrameProps extends HTMLAttributes<HTMLDivElement> {
  shape?: "box" | "panel" | "styledPanel" | "hLine" | "vLine" | "noFrame";
  shadow?: "plain" | "raised" | "sunken";
  padding?: number | string;
}

// QGroupBox.
export interface GroupBoxProps {
  title: ReactNode;
  checkable?: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  onToggle?: (checked: boolean) => void;
  flat?: boolean;
  alignment?: "left" | "center" | "right";
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// QToolBox.
export interface ToolBoxProps {
  items: { label: ReactNode; icon?: Visual; content?: ReactNode; count?: number | string; disabled?: boolean }[];
  currentIndex?: number;
  defaultIndex?: number;
  onCurrentChanged?: (index: number) => void;
  className?: string;
  style?: CSSProperties;
}

// QStackedWidget.
export interface StackedWidgetProps {
  currentIndex?: number;
  animated?: boolean;
  enter?: EnterMotion;
  exit?: ExitMotion;
  children: ReactNode;
  className?: string;
}

// QScrollArea.
export interface ScrollAreaProps {
  "aria-label"?: string;
  height?: number | string;
  maxHeight?: number | string;
  width?: number | string;
  horizontalScrollBarPolicy?: "asNeeded" | "alwaysOn" | "alwaysOff";
  verticalScrollBarPolicy?: "asNeeded" | "alwaysOn" | "alwaysOff";
  widgetResizable?: boolean;
  frame?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// QSplitter.
export interface SplitterProps {
  orientation?: "horizontal" | "vertical";
  // Fractions that sum to 1.
  sizes?: number[];
  // Any weights.
  defaultSizes?: number[];
  onSplitterMoved?: (sizes: number[]) => void;
  minSize?: number;
  handleWidth?: number;
  handleLabel?: string;
  height?: number | string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// QTabBar, and QTabWidget in document mode when tabs carry content.
export interface TabBarProps {
  "aria-label": string;
  tabs: { key?: string | number; label: ReactNode; icon?: Visual; content?: ReactNode; closable?: boolean; modified?: boolean; disabled?: boolean }[];
  currentIndex?: number;
  defaultIndex?: number;
  onCurrentChanged?: (index: number) => void;
  tabsClosable?: boolean;
  onTabCloseRequested?: (index: number) => void;
  movable?: boolean;
  onTabMoved?: (from: number, to: number) => void;
  onAddRequested?: () => void;
  addLabel?: string;
  cornerWidget?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export type SelectionMode = "single" | "multi" | "extended" | "none";

// QListView and QListWidget.
export interface ListViewProps {
  "aria-label": string;
  items: (string | { key?: string | number; label: ReactNode; icon?: Visual; description?: ReactNode; trailing?: ReactNode; checkable?: boolean; checked?: boolean; disabled?: boolean; muted?: boolean })[];
  viewMode?: "list" | "icon";
  selectionMode?: SelectionMode;
  selected?: number[];
  defaultSelected?: number[];
  onSelectionChanged?: (indices: number[]) => void;
  onActivated?: (index: number, item: object) => void;
  onItemChanged?: (index: number, checked: boolean) => void;
  alternatingRowColors?: boolean;
  frame?: boolean;
  emptyText?: ReactNode;
  height?: number | string;
  maxHeight?: number | string;
  className?: string;
  style?: CSSProperties;
}

export interface TreeNode {
  id?: string | number;
  label: ReactNode;
  icon?: Visual | ((open: boolean) => Visual);
  columns?: ReactNode[];
  children?: TreeNode[];
  disabled?: boolean;
}

// QTreeView and QTreeWidget. Nodes without an id are addressed by path, such as "0.1".
export interface TreeViewProps {
  "aria-label": string;
  nodes: TreeNode[];
  columns?: { label: ReactNode; width?: number | string; align?: "left" | "right" | "center" }[];
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string, node: TreeNode) => void;
  onActivated?: (id: string, node: TreeNode) => void;
  selectionMode?: "single" | "none";
  indentation?: number;
  rootIsDecorated?: boolean;
  alternatingRowColors?: boolean;
  headerHidden?: boolean;
  expandsOnDoubleClick?: boolean;
  frame?: boolean;
  height?: number | string;
  maxHeight?: number | string;
  className?: string;
  style?: CSSProperties;
}

// QTableView and QTableWidget.
export interface TableViewProps<Row = any> {
  "aria-label": string;
  columns: { key?: string; label: ReactNode; width?: number | string; align?: "left" | "right" | "center"; sortable?: boolean; editable?: boolean; render?: (row: Row, rowIndex: number, value: unknown) => ReactNode }[];
  rows: Row[];
  sortingEnabled?: boolean;
  sort?: { key: string; order: "asc" | "desc" } | null;
  defaultSort?: { key: string; order: "asc" | "desc" } | null;
  onSortChange?: (sort: { key: string; order: "asc" | "desc" }) => void;
  selectionBehavior?: "rows" | "items";
  selectionMode?: SelectionMode;
  selectedRows?: number[];
  defaultSelectedRows?: number[];
  onSelectionChanged?: (rows: number[]) => void;
  editable?: boolean;
  onCellChanged?: (rowIndex: number, key: string | number, value: unknown) => void;
  onActivated?: (rowIndex: number, row: Row) => void;
  showGrid?: boolean;
  alternatingRowColors?: boolean;
  verticalHeader?: boolean;
  horizontalHeader?: boolean;
  emptyText?: ReactNode;
  height?: number | string;
  maxHeight?: number | string;
  className?: string;
  style?: CSSProperties;
}

// QColumnView.
export interface ColumnViewProps {
  "aria-label"?: string;
  nodes: TreeNode[];
  path?: string[];
  defaultPath?: string[];
  onPathChange?: (path: string[]) => void;
  onSelect?: (node: TreeNode, path: string[]) => void;
  onActivated?: (node: TreeNode, path: string[]) => void;
  preview?: (leaf: TreeNode, path: string[]) => ReactNode;
  columnWidth?: number;
  height?: number;
  className?: string;
  style?: CSSProperties;
}

// QUndoView.
export interface UndoViewProps {
  commands: string[];
  index?: number;
  defaultIndex?: number;
  onIndexChanged?: (index: number) => void;
  emptyLabel?: string;
  cleanIndex?: number;
  "aria-label"?: string;
  height?: number | string;
  maxHeight?: number | string;
  className?: string;
}

// QToolTip; whatsThis makes it QWhatsThis.
export interface ToolTipProps {
  text: ReactNode;
  children: ReactElement;
  placement?: "top" | "bottom" | "left" | "right";
  delay?: number;
  whatsThis?: boolean;
  disabled?: boolean;
  defaultOpen?: boolean;
  className?: string;
}

export interface Rect { x: number; y: number; width: number; height: number }

// QRubberBand. Children with data-rubber-key that the band touches are reported as keys.
export interface RubberBandProps {
  shape?: "rectangle" | "line";
  geometry?: Rect;
  onSelectionChange?: (rect: Rect, keys: string[]) => void;
  onSelectionEnd?: (rect: Rect, keys: string[]) => void;
  height?: number | string;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// QMessageBox. Without a title, text becomes the title.
export interface MessageBoxProps {
  icon?: "information" | "warning" | "critical" | "question";
  title?: ReactNode;
  text: ReactNode;
  informativeText?: ReactNode;
  detailedText?: string;
  buttons?: DialogButtonBoxProps["buttons"];
  defaultButton?: string;
  escapeButton?: string;
  checkBox?: ReactNode;
  checkBoxChecked?: boolean;
  onCheckBoxChange?: (checked: boolean) => void;
  onButton?: (name: string, state: { checkBoxChecked: boolean }) => void;
  onClose?: () => void;
  width?: DialogProps["width"];
  inline?: boolean;
  children?: ReactNode;
  className?: string;
}

// QInputDialog.
export interface InputDialogProps {
  title?: ReactNode;
  label?: string;
  text?: ReactNode;
  inputMode?: "text" | "int" | "double" | "item";
  textEchoMode?: "normal" | "password";
  multiline?: boolean;
  value?: string | number;
  defaultValue?: string | number;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  items?: string[];
  editable?: boolean;
  okLabel?: string;
  cancelLabel?: string;
  onAccept?: (value: string | number) => void;
  onReject?: () => void;
  inline?: boolean;
  className?: string;
}

// QProgressDialog. maximum equal to minimum shows a busy bar.
export interface ProgressDialogProps {
  title?: ReactNode;
  labelText?: ReactNode;
  value?: number;
  minimum?: number;
  maximum?: number;
  cancelButtonText?: string | null;
  onCancel?: () => void;
  minimumDuration?: number;
  autoClose?: boolean;
  inline?: boolean;
  className?: string;
}

// QErrorMessage.
export interface ErrorMessageProps {
  message?: string;
  messages?: string[];
  title?: ReactNode;
  onClose?: () => void;
  inline?: boolean;
  className?: string;
}

// QColorDialog. Theme swatches are read from the current theme's tokens.
export interface ColorDialogProps {
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  onAccept?: (hex: string) => void;
  onReject?: () => void;
  showAlpha?: boolean;
  customColors?: string[];
  noButtons?: boolean;
  title?: ReactNode;
  inline?: boolean;
  className?: string;
}

export interface FontValue {
  family: string;
  style?: "Light" | "Regular" | "Medium" | "Semibold" | "Bold" | "Light italic" | "Italic" | "Bold italic";
  size?: number;
  underline?: boolean;
  strikeout?: boolean;
}

// QFontDialog.
export interface FontDialogProps {
  value?: FontValue;
  defaultValue?: FontValue;
  onChange?: (font: FontValue) => void;
  onAccept?: (font: FontValue) => void;
  onReject?: () => void;
  families?: string[];
  sampleText?: string;
  noButtons?: boolean;
  title?: ReactNode;
  inline?: boolean;
  className?: string;
}

export interface FileEntry {
  name: string;
  type: "dir" | "file";
  size?: number;
  modified?: Date | string;
  hidden?: boolean;
  children?: FileEntry[];
}

// QFileDialog over a tree the consumer provides.
export interface FileDialogProps {
  files: FileEntry[];
  fileMode?: "open" | "openMultiple" | "save" | "directory";
  directory?: string | string[];
  nameFilters?: string[];
  selectedNameFilter?: string;
  defaultSuffix?: string;
  defaultFileName?: string;
  viewMode?: "detail" | "list";
  showHidden?: boolean;
  rootLabel?: string;
  acceptLabel?: string;
  onAccept?: (paths: string[]) => void;
  onReject?: () => void;
  onDirectoryEntered?: (path: string) => void;
  title?: ReactNode;
  inline?: boolean;
  className?: string;
}

// QWizard.
export interface WizardProps {
  title: ReactNode;
  pages: { title: ReactNode; subtitle?: ReactNode; content: ReactNode; isComplete?: boolean }[];
  currentIndex?: number;
  defaultIndex?: number;
  onCurrentChanged?: (index: number) => void;
  onFinish?: () => void;
  onCancel?: () => void;
  onHelp?: () => void;
  wizardStyle?: "modern" | "classic";
  backLabel?: string;
  nextLabel?: string;
  finishLabel?: string;
  cancelLabel?: string;
  inline?: boolean;
  className?: string;
}

// QSplashScreen.
export interface SplashScreenProps {
  title: ReactNode;
  subtitle?: ReactNode;
  script?: string;
  logo?: ReactNode;
  message?: ReactNode;
  alignment?: "bottomLeft" | "bottomCenter" | "bottomRight";
  // 0 to 100, or true for indeterminate.
  progress?: number | true | null;
  spinner?: boolean;
  width?: number;
  inline?: boolean;
  className?: string;
}

// Keycaps for a shortcut string, as drawn inside menus.
export interface KeysProps {
  value: string;
  className?: string;
}

export type CodeLanguage =
  | "javascript" | "js" | "jsx" | "ts" | "tsx" | "typescript" | "rust" | "rs" | "python" | "py" | "go"
  | "c" | "cpp" | "java" | "kotlin" | "csharp" | "lua" | "shell" | "bash" | "sh" | "json" | "css"
  | "html" | "xml" | "toml" | "yaml" | "yml" | "sql" | "diff" | "plain";

// QPlainTextEdit set up as Qt's Code Editor example.
export interface CodeEditorProps {
  value?: string;
  defaultValue?: string;
  onChange?: (text: string) => void;
  language?: CodeLanguage;
  filename?: string;
  "aria-label"?: string;
  readOnly?: boolean;
  wrap?: boolean;
  onWrapChange?: (wrap: boolean) => void;
  tabSize?: number;
  insertSpaces?: boolean;
  lineNumbers?: boolean;
  startLineNumber?: number;
  // Line numbers to mark with bgColor-accent-muted.
  highlightLines?: number[];
  placeholder?: string;
  height?: number | string;
  maxHeight?: number | string;
  header?: boolean;
  copyButton?: boolean;
  wrapToggle?: boolean;
  // Extra ToolButtons for the header.
  actions?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// Mobile. Every mobile component sets data-density="touch" on its own root; set it on html for a whole mobile page.

// A phone viewport for mockups and previews; never shipped in a real app.
export interface MobileFrameProps {
  children?: ReactNode;
  // Default 390 by 844.
  width?: number;
  height?: number;
  time?: string;
  statusBar?: boolean;
  homeIndicator?: boolean;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

export interface MobileScreenProps {
  appBar?: ReactElement;
  bottomNav?: ReactElement;
  fab?: ReactElement;
  // BottomSheet and Snackbar elements.
  overlays?: ReactNode;
  // "inset" paints the body bgColor-inset for inset ListSections.
  surface?: "default" | "inset";
  // Turns on pull to refresh; the indicator spins until the promise settles. Offer a visible refresh too.
  onRefresh?: () => Promise<unknown> | void;
  // A KeyboardFooter with the screen's primary action, under the body.
  footer?: ReactElement;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface AppBarAction {
  icon: Visual;
  label: string;
  onClick?: () => void;
}

export interface AppBarProps {
  title: ReactNode;
  subtitle?: ReactNode;
  // Renders a chevron-left Back IconButton.
  onBack?: () => void;
  backLabel?: string;
  // Replaces the Back button, for example a menu IconButton.
  leading?: ReactNode;
  // Up to three; keep two and move the rest into an overflow BottomSheet.
  actions?: (AppBarAction | ReactElement)[] | ReactNode;
  size?: "small" | "large";
  bordered?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface BottomNavItem {
  label: string;
  icon: Visual;
  activeIcon?: Visual;
  // A count, or true for a dot.
  badge?: number | string | boolean;
  key?: string | number;
  href?: string;
  onClick?: (event: unknown) => void;
}

export interface BottomNavProps {
  // Three to five items.
  items: BottomNavItem[];
  // An item's key, else its index.
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (value: string | number) => void;
  // Icons only by default; labels stay as each item's accessible name. true shows them under the icons.
  showLabels?: boolean;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

export interface BottomSheetProps {
  open: boolean;
  onClose?: () => void;
  title?: ReactNode;
  // Required when there is no title.
  "aria-label"?: string;
  description?: ReactNode;
  // Buttons, stacked full width; the accepting Button goes last.
  actions?: ReactNode;
  size?: "auto" | "half" | "full";
  // false turns off drag, scrim tap and Escape.
  dismissible?: boolean;
  grabber?: boolean;
  children?: ReactNode;
  className?: string;
}

export interface SnackbarProps {
  open: boolean;
  onClose?: () => void;
  message?: ReactNode;
  children?: ReactNode;
  // The Snackbar closes after the action runs.
  action?: { label: string; onClick?: () => void; cue?: SoundCue };
  icon?: Visual;
  closable?: boolean;
  // Milliseconds; 0 keeps it open. Default 5000.
  duration?: number;
  className?: string;
}

export interface ListSectionProps {
  header?: ReactNode;
  footer?: ReactNode;
  // Required when there is no header.
  "aria-label"?: string;
  variant?: "inset" | "plain";
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// One action per side of a swipeable ListItem.
export interface SwipeAction {
  label: string;
  icon: Visual;
  tone?: "neutral" | Role;
  onSwipe: () => void;
}

export interface ListItemProps {
  headline: ReactNode;
  // Revealed by dragging toward the end (right in left-to-right text) and committed past 40% of the row.
  swipeStart?: SwipeAction;
  // Revealed by dragging toward the start (left in left-to-right text).
  swipeEnd?: SwipeAction;
  supporting?: ReactNode;
  overline?: ReactNode;
  // An Octicon name renders a 32px squircle tile; an element (an Avatar) renders as is.
  leading?: IconName | ReactNode;
  leadingTone?: "neutral" | Role;
  trailingText?: ReactNode;
  // A control such as a Toggle; the row itself is then not tappable.
  trailing?: ReactNode;
  onClick?: () => void;
  href?: string;
  // Default: shown when the row is tappable and has no trailing control.
  chevron?: boolean;
  selected?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface HoldMenuItem {
  label: string;
  icon: Visual;
  onSelect?: () => void;
  variant?: "default" | "danger";
  disabled?: boolean;
  key?: string | number;
}

// Press and hold the child button, slide to an option, release to choose. A tap still runs the button's onClick.
// Right-click, the Menu key, Shift+F10 and the arrow key pointing at the menu open it for tapping.
export interface HoldMenuProps {
  // One button element.
  children: ReactElement;
  items: HoldMenuItem[];
  onSelect?: (item: HoldMenuItem, index: number) => void;
  // "stack" (default): labelled options in a column. "arc": two to four icon-only options fanned around the trigger.
  layout?: "stack" | "arc";
  direction?: "up" | "down";
  align?: "end" | "start";
  // Milliseconds; default 400 (duration-hold).
  holdDelay?: number;
  // A tap opens the menu instead of passing through; for triggers with no action of their own.
  tapOpens?: boolean;
  // Arc radius in px; default grows with the number of options.
  radius?: number;
  // The arc's prompt before an option is under the finger. Default "Slide to choose".
  hint?: string;
  "aria-label"?: string;
  className?: string;
}

export interface FABProps {
  // The accessible name; shown as text when extended.
  label: string;
  // Press and hold opens these; a tap still runs onClick, or opens them when there is no onClick.
  actions?: HoldMenuItem[];
  actionsLayout?: "stack" | "arc";
  actionsLabel?: string;
  onAction?: (item: HoldMenuItem, index: number) => void;
  holdDelay?: number;
  icon?: Visual;
  extended?: boolean;
  variant?: "primary" | "default";
  size?: "medium" | "small";
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface SearchBarProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  onCancel?: () => void;
  placeholder?: string;
  "aria-label"?: string;
  // When Cancel shows. Default "focus": while focused or filled.
  cancel?: "focus" | "always" | "never";
  cancelLabel?: string;
  className?: string;
  style?: CSSProperties;
}

export interface ChipGroupOption {
  value: string;
  label: string;
  icon?: Visual;
  count?: number | string;
  disabled?: boolean;
}

export interface ChipGroupProps {
  options: ChipGroupOption[];
  // A value, or an array of values when multiple.
  value?: string | string[] | null;
  defaultValue?: string | string[] | null;
  onChange?: (value: string | string[] | null) => void;
  multiple?: boolean;
  // Lets a single choice be turned off.
  allowEmpty?: boolean;
  // Wrap onto several lines instead of scrolling sideways.
  wrap?: boolean;
  "aria-label": string;
  className?: string;
  style?: CSSProperties;
}

// Widgets: home-screen widget surfaces in the iOS sizes (Android 2x2, 4x2, 4x4).
export interface WidgetProps {
  // small 158x158, medium 338x158, large 338x354.
  size?: "small" | "medium" | "large";
  title?: ReactNode;
  icon?: Visual;
  headerTrailing?: ReactNode;
  footer?: ReactNode;
  tone?: "default" | "tinted" | "accent";
  // Fill the parent's width at the same aspect ratio.
  fluid?: boolean;
  // Makes the whole widget one link.
  href?: string;
  onClick?: () => void;
  "aria-label"?: string;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface StatWidgetProps extends Omit<WidgetProps, "children"> {
  // Preformatted, for example "8,204".
  value: ReactNode;
  label?: ReactNode;
  unit?: ReactNode;
  // tone overrides the colour picked from trend (up success, down danger, flat muted).
  delta?: { value: ReactNode; trend?: "up" | "down" | "flat"; tone?: "success" | "danger" | "attention" | "neutral" };
  sparkline?: number[];
  caption?: ReactNode;
}

export interface ListWidgetItem {
  label: ReactNode;
  meta?: ReactNode;
  leading?: Visual;
  done?: boolean;
  key?: string | number;
}

export interface ListWidgetProps extends Omit<WidgetProps, "children"> {
  items: ListWidgetItem[];
  // Default 3 in small and medium, 7 in large.
  maxItems?: number;
  emptyText?: ReactNode;
}

export interface ProgressWidgetProps extends Omit<WidgetProps, "children"> {
  value: number;
  max?: number;
  label?: string;
  caption?: ReactNode;
  // Default: the percentage.
  valueText?: string;
  display?: "ring" | "bar";
}

export interface ActionsWidgetProps extends Omit<WidgetProps, "children" | "href" | "onClick"> {
  // Up to four (eight in large); each tile is its own link.
  actions: { icon: Visual; label: string; href?: string; onClick?: () => void }[];
}

export interface SparklineProps {
  data: number[];
}

// Hooks and constants for mobile layouts.
// Purrimer.useMediaQuery(query: string): boolean
// Purrimer.useIsMobile(): boolean, true below 768px
// Purrimer.useIsTouch(): boolean, true for a coarse pointer
// Purrimer.mobile: { breakpoint: 768, touchTarget: 44 }

// Touch scope. MobileFrame, MobileScreen, BottomSheet, MobileNavigator and TouchScope set it for everything inside them,
// and so does data-density="touch" on html. Adaptive components (Slider, Select, Tabs and the others the mobile book lists)
// render their touch design inside it and their desktop design elsewhere; their density prop forces one or the other.
export type Density = "touch" | "default";

export interface TouchScopeProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface NavigateOptions {
  // push slides, fade crossfades, shared crossfades while data-shared elements travel, none jumps.
  transition?: "push" | "pop" | "fade" | "shared" | "none";
  // Shorthand for transition "shared".
  shared?: boolean;
}

export interface NavigatorApi {
  push(screen: string, params?: object, opts?: NavigateOptions): void;
  replace(screen: string, params?: object, opts?: NavigateOptions): void;
  pop(opts?: NavigateOptions): void;
  popToRoot(opts?: NavigateOptions): void;
  // Switching to the current tab returns it to its root, or scrolls the root to the top.
  switchTab(key: string): void;
  screen: string;
  params: any;
  tab?: string;
  depth: number;
  canGoBack: boolean;
  // True for the top screen of the current tab.
  active: boolean;
}

export interface NavigatorScreenProps {
  nav: NavigatorApi;
  params: any;
  active: boolean;
}

export interface MobileNavigatorTab {
  key: string;
  label: string;
  icon: Visual;
  activeIcon?: Visual;
  badge?: number | string | boolean;
  // The tab's root screen; defaults to key.
  screen?: string;
  params?: object;
}

export interface MobileNavigatorProps {
  // Screen name to component. Each screen renders its own MobileScreen.
  screens: Record<string, (props: NavigatorScreenProps) => ReactElement | null>;
  // Without tabs: the first screen.
  initialScreen?: string;
  initialParams?: object;
  // Three to five; each keeps its own stack. The navigator draws the BottomNav.
  tabs?: MobileNavigatorTab[];
  defaultTab?: string;
  showLabels?: boolean;
  // Replaces the default BottomNav.
  bottomNav?: (nav: NavigatorApi) => ReactElement;
  // Default true: a swipe from the leading 20px goes back.
  edgeSwipe?: boolean;
  // Pushes browser history entries so the browser and Android back buttons pop.
  history?: boolean;
  onNavigate?: (state: { tab?: string; screen: string; depth: number }) => void;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

// Purrimer.useNavigator(): NavigatorApi, inside a MobileNavigator screen.
// Purrimer.useTouchDensity(density?: Density): boolean, true inside a touch scope.

export interface WheelPickerColumn {
  options: (string | { value: string; label: ReactNode })[];
  value?: string;
  onChange?: (value: string, index: number) => void;
  // The column's accessible name, such as "Hours".
  label?: string;
  // A fixed width, such as "64px"; columns share the rest.
  width?: string;
  align?: "start" | "center" | "end";
  key?: string;
}

// Scroll-snap wheels; each column is a spinbutton and ticks at each row.
export interface WheelPickerProps {
  columns?: WheelPickerColumn[];
  // One column without columns.
  options?: WheelPickerColumn["options"];
  value?: string;
  onChange?: (value: string, index: number) => void;
  "aria-label": string;
  className?: string;
  style?: CSSProperties;
}

// The primary action of a form screen; rides above the on-screen keyboard (visualViewport). Pass it as MobileScreen's footer.
export interface KeyboardFooterProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// Inside a touch scope Dialog, MessageBox, InputDialog, ProgressDialog and ErrorMessage become alert sheets,
// Menu and ActionMenu become action sheets, DialogButtonBox stacks, and ToolTip renders only its child.
// Each also takes density?: Density.

// A short decision in a bottom sheet.
export interface AlertSheetProps {
  open?: boolean;
  onClose?: () => void;
  title: ReactNode;
  description?: ReactNode;
  // A MessageBox icon name, or any Octicon with a tone.
  icon?: "information" | "warning" | "critical" | "question" | Visual;
  tone?: "accent" | "info" | "attention" | "danger" | "success";
  buttons?: DialogButtonBoxProps["buttons"];
  defaultButton?: string;
  onButton?: (name: string, role: ButtonRole) => void;
  // Replaces buttons.
  actions?: ReactNode;
  dismissible?: boolean;
  inline?: boolean;
  children?: ReactNode;
  className?: string;
}

// A menu in a bottom sheet.
export interface ActionSheetProps {
  open: boolean;
  onClose?: (reason: "select" | "outside" | "cancel") => void;
  items: (MenuItem | ActionListItem)[];
  onSelect?: (item: MenuItem | ActionListItem, index: number) => void;
  title?: ReactNode;
  description?: ReactNode;
  closeOnSelect?: boolean;
  // false hides the Cancel button.
  cancelLabel?: string | false;
  backLabel?: string;
  inline?: boolean;
  "aria-label"?: string;
  className?: string;
}

// An info button that opens a short explanation in a sheet; the phone's answer to a tooltip.
export interface InfoButtonProps {
  title: ReactNode;
  // The explanation: a string becomes 16px text.
  children: ReactNode;
  icon?: IconName;
  closeLabel?: string;
  defaultOpen?: boolean;
  "aria-label"?: string;
  className?: string;
}

// Inside a touch scope a Banner with onDismiss swipes sideways to dismiss, and a Wizard becomes one screen
// per step in a full-height sheet (or in place with inline), with stepLabel?: string ("Step {position} of {count}").
// Both also take density?: Density.

export interface ReorderListItem {
  key?: string | number;
  id?: string | number;
  headline: ReactNode;
  supporting?: ReactNode;
  overline?: ReactNode;
  leading?: IconName | ReactNode;
  leadingTone?: string;
  trailingText?: ReactNode;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
}

// A list reordered by holding a row, or pressing its handle, and dragging it.
export interface ReorderListProps<T extends ReorderListItem = ReorderListItem> {
  items?: T[];
  defaultItems?: T[];
  onReorder?: (items: T[], from: number, to: number) => void;
  header?: ReactNode;
  footer?: ReactNode;
  variant?: "inset" | "plain";
  disabled?: boolean;
  // Strings for screen readers and the move buttons; {name}, {position} and {count} are filled in.
  labels?: Partial<Record<"item" | "reorder" | "instructions" | "moveUp" | "moveDown" | "done" | "picked" | "position" | "moved" | "dropped" | "cancelled", string>>;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

// Slides on scroll snap with a marker that follows the scroll.
export interface CarouselProps {
  children?: ReactNode;
  items?: ReactNode[];
  index?: number;
  defaultIndex?: number;
  onChange?: (index: number) => void;
  // Shows the edge of the next slide.
  peek?: boolean;
  // false hides the previous and next buttons and the marker.
  controls?: boolean;
  height?: number | string;
  labels?: Partial<Record<"previous" | "next" | "of", string>>;
  "aria-label": string;
  className?: string;
  style?: CSSProperties;
}

// A photo on a dark stage: pinch or double-tap to zoom, drag to pan, drag down to close.
export interface ImageViewerProps {
  src: string;
  alt: string;
  caption?: ReactNode;
  open?: boolean;
  onClose?: () => void;
  // Drawn in place instead of over the screen, for docs and previews.
  inline?: boolean;
  // Default 4.
  maxScale?: number;
  labels?: Partial<Record<"image" | "stage" | "close" | "zoomIn" | "zoomOut", string>>;
  className?: string;
  style?: CSSProperties;
}
