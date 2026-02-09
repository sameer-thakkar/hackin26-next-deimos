/**
 * Finds a specific block type within a collection of blocks
 *
 * Searches through the blocks array to locate the first block matching
 * the specified block type. Essential for block-based page rendering.
 *
 * @example
 * ```typescript
 * const bannerBlock = findBlock({ blocks, targetBlock: 'banner' });
 * ```
 */
export const findBlock = ({ blocks, targetBlock }: any) => {
	return blocks?.find((block: any) => block.blockType === targetBlock);
};
