export interface LayoutItem {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  [key: string]: any;
}

// Check if two items overlap
export const collides = (rect1: LayoutItem, rect2: LayoutItem): boolean => {
  return (
    rect1.x < rect2.x + rect2.w &&
    rect1.x + rect1.w > rect2.x &&
    rect1.y < rect2.y + rect2.h &&
    rect1.y + rect1.h > rect2.y
  );
};

// The "Gravity" Engine
// This ensures that when 'layoutItem' moves, it pushes others down.
export const resolveCollisions = (
  layout: LayoutItem[],
  layoutItem: LayoutItem
): LayoutItem[] => {
  let newLayout = [...layout];

  // We compare the moving item against everything else
  for (let i = 0; i < newLayout.length; i++) {
    const otherItem = newLayout[i];

    // Don't compare with self
    if (otherItem.id === layoutItem.id) continue;

    // If they overlap
    if (collides(layoutItem, otherItem)) {
      // Move the other item DOWN to clear the space
      let newY = layoutItem.y + layoutItem.h;

      // Update the other item
      otherItem.y = newY;

      // RECURSION: Since we moved 'otherItem', it might now hit someone else!
      // We run this function again for the item we just moved.
      newLayout = resolveCollisions(newLayout, otherItem);
    }
  }
  return newLayout;
};
