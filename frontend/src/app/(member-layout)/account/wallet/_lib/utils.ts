/** "3 pledges waiting for their deadline". */
export function heldCaption(count: number) {
  return count === 1 ? '1 pledge waiting for its deadline' : `${count} pledges waiting for their deadline`;
}
