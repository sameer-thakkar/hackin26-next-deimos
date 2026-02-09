import { findBlock } from './blockUtils';

describe('test > blockUtils', () => {
	describe('utility > findBlock', () => {
		it('should find a block with matching blockType', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					blockData: { title: 'Test Accordion' },
				},
				{
					id: 'block-2',
					blockType: 'card',
					blockData: { title: 'Test Card' },
				},
				{
					id: 'block-3',
					blockType: 'richtext-block',
					blockData: { content: 'Test Content' },
				},
			];

			const result = findBlock({ blocks, targetBlock: 'card' });

			expect(result).toEqual({
				id: 'block-2',
				blockType: 'card',
				blockData: { title: 'Test Card' },
			});
		});

		it('should return the first matching block when multiple blocks have the same type', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'card',
					blockData: { title: 'First Card' },
				},
				{
					id: 'block-2',
					blockType: 'card',
					blockData: { title: 'Second Card' },
				},
				{
					id: 'block-3',
					blockType: 'card',
					blockData: { title: 'Third Card' },
				},
			];

			const result = findBlock({ blocks, targetBlock: 'card' });

			expect(result).toEqual({
				id: 'block-1',
				blockType: 'card',
				blockData: { title: 'First Card' },
			});
		});

		it('should return undefined when target block is not found', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					blockData: { title: 'Test Accordion' },
				},
				{
					id: 'block-2',
					blockType: 'card',
					blockData: { title: 'Test Card' },
				},
			];

			const result = findBlock({ blocks, targetBlock: 'tab-wrapper' });

			expect(result).toBeUndefined();
		});

		it('should return undefined when blocks array is empty', () => {
			const blocks: any[] = [];

			const result = findBlock({ blocks, targetBlock: 'card' });

			expect(result).toBeUndefined();
		});

		it('should return undefined when blocks is null', () => {
			const result = findBlock({ blocks: null, targetBlock: 'card' });

			expect(result).toBeUndefined();
		});

		it('should return undefined when blocks is undefined', () => {
			const result = findBlock({
				blocks: undefined,
				targetBlock: 'card',
			});

			expect(result).toBeUndefined();
		});

		it('should find accordion block type', () => {
			const blocks = [
				{
					id: '6931e3e435597d99ff6384a3',
					blockType: 'accordion',
					blockData: {
						title: 'Frequently asked questions',
						useFaqSchema: true,
						layout: 'single-column',
						items: [
							{
								title: 'How long do cruises last?',
								richText: {
									markdown: 'Cruises are usually 1.5 hours.',
								},
							},
						],
					},
					hideBlock: false,
				},
			];

			const result = findBlock({ blocks, targetBlock: 'accordion' });

			expect(result).toBeDefined();
			expect(result.blockType).toBe('accordion');
			expect(result.id).toBe('6931e3e435597d99ff6384a3');
		});

		it('should find tab-wrapper block type', () => {
			const blocks = [
				{
					id: '6931e3e435597d99ff63849f',
					blockType: 'tab-wrapper',
					blockData: {
						title: 'Find your best cruise match',
						tabItems: [
							{
								title: 'Short sightseeing',
								tabContent: [],
							},
							{
								title: 'Dinner cruise',
								tabContent: [],
							},
						],
					},
					hideBlock: false,
				},
			];

			const result = findBlock({ blocks, targetBlock: 'tab-wrapper' });

			expect(result).toBeDefined();
			expect(result.blockType).toBe('tab-wrapper');
			expect(result.blockData.tabItems).toHaveLength(2);
		});

		it('should find richtext-block type', () => {
			const blocks = [
				{
					id: '6931e3e435597d99ff63849e',
					blockType: 'richtext-block',
					blockData: {
						richText: {
							markdown: '## What to expect on a cruise',
						},
					},
					hideBlock: false,
				},
			];

			const result = findBlock({ blocks, targetBlock: 'richtext-block' });

			expect(result).toBeDefined();
			expect(result.blockType).toBe('richtext-block');
		});

		it('should find carousel-section block type', () => {
			const blocks = [
				{
					id: '6931e3e435597d99ff63849d',
					blockType: 'carousel-section',
					blockData: {
						title: 'Why take a cruise?',
						cardInARow: 1,
						blocks: [],
					},
					hideBlock: false,
				},
			];

			const result = findBlock({
				blocks,
				targetBlock: 'carousel-section',
			});

			expect(result).toBeDefined();
			expect(result.blockType).toBe('carousel-section');
		});

		it('should find grid-section block type', () => {
			const blocks = [
				{
					id: '6931e3e435597d99ff6384a1',
					blockType: 'grid-section',
					blockData: {
						title: 'Where to board',
						cardInARow: 2,
						blocks: [],
					},
					hideBlock: false,
				},
			];

			const result = findBlock({ blocks, targetBlock: 'grid-section' });

			expect(result).toBeDefined();
			expect(result.blockType).toBe('grid-section');
		});

		it('should find card block type', () => {
			const blocks = [
				{
					id: '6931e66b35597d99ff6384a4',
					blockType: 'card',
					blockData: {
						title: 'See two continents',
						richText: {
							markdown: 'Glide along the Bosphorus.',
						},
						mediaItems: [],
					},
					hideBlock: false,
				},
			];

			const result = findBlock({ blocks, targetBlock: 'card' });

			expect(result).toBeDefined();
			expect(result.blockType).toBe('card');
		});

		it('should handle blocks with hideBlock property', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					blockData: {},
					hideBlock: true,
				},
				{
					id: 'block-2',
					blockType: 'card',
					blockData: {},
					hideBlock: false,
				},
			];

			// findBlock doesn't filter by hideBlock, it just finds by type
			const result = findBlock({ blocks, targetBlock: 'accordion' });

			expect(result).toBeDefined();
			expect(result.id).toBe('block-1');
			expect(result.hideBlock).toBe(true);
		});

		it('should handle blocks with additional custom properties', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'custom-block',
					blockData: { content: 'test' },
					customProp1: 'value1',
					customProp2: { nested: 'value' },
				},
			];

			const result = findBlock({ blocks, targetBlock: 'custom-block' });

			expect(result).toBeDefined();
			expect(result.customProp1).toBe('value1');
			expect(result.customProp2).toEqual({ nested: 'value' });
		});

		it('should handle searching in nested blocks structure', () => {
			const blocks = [
				{
					id: 'carousel-1',
					blockType: 'carousel-section',
					blockData: {
						title: 'Parent Carousel',
						blocks: [
							{
								id: 'card-1',
								blockType: 'card',
								blockData: { title: 'Nested Card' },
							},
						],
					},
				},
			];

			const result = findBlock({
				blocks,
				targetBlock: 'carousel-section',
			});

			expect(result).toBeDefined();
			expect(result.blockType).toBe('carousel-section');
			// Note: findBlock doesn't search nested blocks, only top-level
		});

		it('should be case-sensitive when matching blockType', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'Accordion',
					blockData: {},
				},
			];

			const result = findBlock({ blocks, targetBlock: 'accordion' });

			expect(result).toBeUndefined();
		});

		it('should handle empty string as targetBlock', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'card',
					blockData: {},
				},
			];

			const result = findBlock({ blocks, targetBlock: '' });

			expect(result).toBeUndefined();
		});

		it('should handle blocks without blockType property', () => {
			const blocks = [
				{
					id: 'block-1',
					blockData: {},
				},
				{
					id: 'block-2',
					blockType: 'card',
					blockData: {},
				},
			];

			const result = findBlock({ blocks, targetBlock: 'card' });

			expect(result).toBeDefined();
			expect(result.id).toBe('block-2');
		});

		it('should handle blocks with null blockType', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: null,
					blockData: {},
				},
				{
					id: 'block-2',
					blockType: 'card',
					blockData: {},
				},
			];

			const result = findBlock({ blocks, targetBlock: 'card' });

			expect(result).toBeDefined();
			expect(result.id).toBe('block-2');
		});

		it('should handle blocks with undefined blockType', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: undefined,
					blockData: {},
				},
				{
					id: 'block-2',
					blockType: 'card',
					blockData: {},
				},
			];

			const result = findBlock({ blocks, targetBlock: 'card' });

			expect(result).toBeDefined();
			expect(result.id).toBe('block-2');
		});

		it('should work with complex real-world block structure', () => {
			const blocks = [
				{
					blockData: {
						title: 'Why take an Istanbul cruise',
						cardInARow: 1,
						richText: {
							root: {
								children: [
									{
										children: [
											{
												detail: 0,
												format: 0,
												mode: 'normal',
												style: '',
												text: 'some rich text',
												type: 'text',
												version: 1,
											},
										],
										direction: null,
										format: '',
										indent: 0,
										type: 'paragraph',
										version: 1,
									},
								],
							},
							markdown: 'some rich text',
						},
						blocks: [
							{
								blockData: {
									title: 'See two continents',
									richText: {
										markdown:
											'Glide along the Bosphorus and admire iconic views.',
									},
									mediaItems: [
										{
											media: {
												alt: "Maiden's Tower",
												url: 'https://cdn.example.com/image.jpg',
												type: 'IMAGE',
												mediaId: 330090,
											},
										},
									],
									action: [],
								},
								hideBlock: false,
								id: '6931e66b35597d99ff6384a4',
								blockType: 'card',
							},
						],
					},
					hideBlock: false,
					id: '6931e3e435597d99ff63849d',
					blockName: 'Why take a cruise?',
					blockType: 'carousel-section',
				},
			];

			const result = findBlock({
				blocks,
				targetBlock: 'carousel-section',
			});

			expect(result).toBeDefined();
			expect(result.blockType).toBe('carousel-section');
			expect(result.blockData.blocks).toHaveLength(1);
			expect(result.blockData.blocks[0].blockType).toBe('card');
		});

		it('should handle targetBlock with special characters', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'tab-wrapper',
					blockData: {},
				},
			];

			const result = findBlock({ blocks, targetBlock: 'tab-wrapper' });

			expect(result).toBeDefined();
			expect(result.blockType).toBe('tab-wrapper');
		});

		it('should handle large arrays efficiently', () => {
			const blocks = Array.from({ length: 1000 }, (_, i) => ({
				id: `block-${i}`,
				blockType: `type-${i}`,
				blockData: {},
			}));

			// Add target block at the end
			blocks.push({
				id: 'target-block',
				blockType: 'target-type',
				blockData: { found: true },
			});

			const result = findBlock({ blocks, targetBlock: 'target-type' });

			expect(result).toBeDefined();
			expect(result.id).toBe('target-block');
			expect(result.blockData.found).toBe(true);
		});

		it('should return first match even when target appears multiple times with different data', () => {
			const blocks = [
				{
					id: 'block-1',
					blockType: 'accordion',
					blockData: { version: 1 },
				},
				{
					id: 'block-2',
					blockType: 'accordion',
					blockData: { version: 2 },
				},
			];

			const result = findBlock({ blocks, targetBlock: 'accordion' });

			expect(result.blockData.version).toBe(1);
		});
	});
});
