const paths = {
  file: "M5 3h9l5 5v13H5z M14 3v6h5 M9 13h6 M9 17h4",
  sparkles:
    "M10 4C9 11 8 12 2 13c6 1 7 2 8 9 1-7 2-8 8-9-6-1-7-2-8-9Z M18 2v6 M15 5h6 M19 17v4 M17 19h4",
  pen: "m4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1 1-5Z M14 6l4 4 M13 21h8",
  wand: "M3 18 15 6l3 3L6 21z M12 9l3 3 M7 2v5 M4.5 4.5h5 M19 14v6 M16 17h6 M19 2h2",
  send: "M21 3 3 10l8 3 3 8 7-18Z M11 13 21 3",
  check: "M8 5H5v16h14V5h-3 M9 3h6v4H9z M8 14l3 3 5-6",
  box: "M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5",
  cart: "M2 3h3l3 13h11l3-9H6 M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0 M19 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
  users: "M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M2 20c0-7 14-7 14 0 M16 4q6 4 0 8 M18 15q4 1 4 5",
  upload: "M12 16V3 M7 8l5-5 5 5 M3 15v5h18v-5",

  diagram: "M3 4h6v5H3z M15 15h6v5h-6z M3 15h6v5H3z M6 9v6 M6 12h10a2 2 0 0 1 2 2v1",
  search: "M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM15.5 15.5 21 21",
  close: "M6 6l12 12M18 6 6 18",
  list: "M3 6h1m4 0h13M3 12h1m4 0h13M3 18h1m4 0h13",
  open: "M6 18 18 6M7 6h11v11",
  done: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 12l3 3 5-6",
  warning: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v6m0 3v.1",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3",
};

export function Glyph({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
