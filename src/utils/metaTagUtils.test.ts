import type { TAccordion } from '@headout/espeon/components/LongformBlocks/LongformBlockAccordion';

import embedStructuredData from 'Components/common/embedStructuredData';

import { getFaqSchemaItems, getFaqSlicesScriptMeta } from './metaTagUtils';

jest.mock('Components/common/embedStructuredData');

describe('test > metaTagUtils', () => {
	const mockEmbedStructuredData = embedStructuredData as jest.MockedFunction<
		typeof embedStructuredData
	>;

	beforeEach(() => {
		jest.clearAllMocks();
	});

	describe('utility > getFaqSchemaItems', () => {
		it('should transform valid accordion items to FAQ schema format', () => {
			const accordions: NonNullable<TAccordion['blockData']>['items'] = [
				{
					title: 'How long do Bosphorus cruises in Istanbul last?',
					richText: {
						markdown:
							'Sightseeing cruises are usually 1.5 hours, while dinner cruises take 3 hours.',
					},
					id: '6936c3d04fe8eee3f564784b',
				},
				{
					title: 'Where do Istanbul cruises depart from?',
					richText: {
						markdown:
							'Popular departure points include Eminonu, Kabatas, and Karakoy piers along the Bosphorus.',
					},
					id: '6936c44a4fe8eee3f564784c',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result).toHaveLength(2);
			expect(result[0]).toEqual({
				'@type': 'Question',
				name: 'How long do Bosphorus cruises in Istanbul last?',
				acceptedAnswer: {
					'@type': 'Answer',
					text: 'Sightseeing cruises are usually 1.5 hours, while dinner cruises take 3 hours.',
				},
			});
			expect(result[1]).toEqual({
				'@type': 'Question',
				name: 'Where do Istanbul cruises depart from?',
				acceptedAnswer: {
					'@type': 'Answer',
					text: 'Popular departure points include Eminonu, Kabatas, and Karakoy piers along the Bosphorus.',
				},
			});
		});

		it('should handle empty accordion array', () => {
			const accordions: NonNullable<TAccordion['blockData']>['items'] =
				[];

			const result = getFaqSchemaItems(accordions);

			expect(result).toEqual([]);
		});

		it('should handle null accordions', () => {
			const result = getFaqSchemaItems(null as any);

			expect(result).toEqual([]);
		});

		it('should handle undefined accordions', () => {
			const result = getFaqSchemaItems(undefined as any);

			expect(result).toEqual([]);
		});

		it('should handle accordion with missing title', () => {
			const accordions: any = [
				{
					richText: {
						markdown: 'This is an answer without a question.',
					},
					id: 'test-id-1',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result).toHaveLength(1);
			expect(result[0]).toEqual({
				'@type': 'Question',
				name: '',
				acceptedAnswer: {
					'@type': 'Answer',
					text: 'This is an answer without a question.',
				},
			});
		});

		it('should handle accordion with null title', () => {
			const accordions: any = [
				{
					title: null,
					richText: {
						markdown: 'Answer text',
					},
					id: 'test-id',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result[0].name).toBe('');
		});

		it('should handle accordion with missing richText', () => {
			const accordions: any = [
				{
					title: 'What is the question?',
					id: 'test-id-2',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result).toHaveLength(1);
			expect(result[0]).toEqual({
				'@type': 'Question',
				name: 'What is the question?',
				acceptedAnswer: {
					'@type': 'Answer',
					text: '',
				},
			});
		});

		it('should handle accordion with null richText', () => {
			const accordions: any = [
				{
					title: 'Question without answer',
					richText: null,
					id: 'test-id',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result[0].acceptedAnswer.text).toBe('');
		});

		it('should handle accordion with richText but missing markdown', () => {
			const accordions: any = [
				{
					title: 'Another question',
					richText: {
						root: {
							children: [],
							direction: null,
							format: '',
							indent: 0,
							type: 'root',
							version: 1,
						},
					},
					id: 'test-id-3',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result[0].acceptedAnswer.text).toBe('');
		});

		it('should handle accordion with null markdown', () => {
			const accordions: any = [
				{
					title: 'Question',
					richText: {
						markdown: null,
					},
					id: 'test-id',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result[0].acceptedAnswer.text).toBe('');
		});

		it('should handle escape characters in title', () => {
			const accordions: any = [
				{
					title: 'What\'s the "best" time & <location> for a cruise?',
					richText: {
						markdown: 'Sunset is best.',
					},
					id: 'test-id-4',
				},
			];

			const result = getFaqSchemaItems(accordions);

			// ESCAPE_REGEX should replace special HTML entities
			expect(result[0].name).toBeDefined();
			expect(result[0]['@type']).toBe('Question');
		});

		it('should handle escape characters in richText markdown', () => {
			const accordions: any = [
				{
					title: 'Simple question',
					richText: {
						markdown:
							'Answer with "quotes" & <tags> and \' apostrophes.',
					},
					id: 'test-id-5',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result[0].acceptedAnswer.text).toBeDefined();
			expect(result[0].acceptedAnswer['@type']).toBe('Answer');
		});

		it('should handle multiple accordions with various states', () => {
			const accordions: any = [
				{
					title: 'Complete question',
					richText: { markdown: 'Complete answer' },
					id: '1',
				},
				{
					title: null,
					richText: { markdown: 'Answer only' },
					id: '2',
				},
				{
					title: 'Question only',
					richText: null,
					id: '3',
				},
				{
					title: null,
					richText: null,
					id: '4',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result).toHaveLength(4);
			expect(result[0].name).toBe('Complete question');
			expect(result[1].name).toBe('');
			expect(result[2].acceptedAnswer.text).toBe('');
			expect(result[3].name).toBe('');
			expect(result[3].acceptedAnswer.text).toBe('');
		});

		it('should preserve FAQ schema structure for all items', () => {
			const accordions: any = [
				{
					title: 'Q1',
					richText: { markdown: 'A1' },
					id: '1',
				},
				{
					title: 'Q2',
					richText: { markdown: 'A2' },
					id: '2',
				},
				{
					title: 'Q3',
					richText: { markdown: 'A3' },
					id: '3',
				},
			];

			const result = getFaqSchemaItems(accordions);

			result.forEach(item => {
				expect(item).toHaveProperty('@type', 'Question');
				expect(item).toHaveProperty('name');
				expect(item).toHaveProperty('acceptedAnswer');
				expect(item.acceptedAnswer).toHaveProperty('@type', 'Answer');
				expect(item.acceptedAnswer).toHaveProperty('text');
			});
		});

		it('should handle accordions with complex markdown content', () => {
			const accordions: any = [
				{
					title: 'What should I know?',
					richText: {
						markdown:
							'## Heading\n\n**Bold text** and *italic*\n\n- List item 1\n- List item 2\n\nParagraph with [links](https://example.com)',
					},
					id: 'complex-id',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result[0].acceptedAnswer.text).toContain('Heading');
			expect(result[0].acceptedAnswer.text).toContain('Bold text');
			expect(result[0].acceptedAnswer.text).toContain('links');
		});

		it('should handle accordions with very long text content', () => {
			const longText = 'A'.repeat(5000);
			const accordions: any = [
				{
					title: longText,
					richText: {
						markdown: longText,
					},
					id: 'long-id',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result[0].name.length).toBeGreaterThan(1000);
			expect(result[0].acceptedAnswer.text.length).toBeGreaterThan(1000);
		});

		it('should handle accordions with special Unicode characters', () => {
			const accordions: any = [
				{
					title: '¿Cuánto tiempo dura? 你好 こんにちは',
					richText: {
						markdown:
							'Réponse en français avec des caractères spéciaux: €, £, ¥',
					},
					id: 'unicode-id',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result[0].name).toContain('¿Cuánto');
			expect(result[0].acceptedAnswer.text).toContain('français');
		});

		it('should handle empty string title and markdown', () => {
			const accordions: any = [
				{
					title: '',
					richText: {
						markdown: '',
					},
					id: 'empty-strings',
				},
			];

			const result = getFaqSchemaItems(accordions);

			expect(result[0].name).toBe('');
			expect(result[0].acceptedAnswer.text).toBe('');
		});

		it('should map array correctly maintaining order', () => {
			const accordions: any = Array.from({ length: 10 }, (_, i) => ({
				title: `Question ${i + 1}`,
				richText: {
					markdown: `Answer ${i + 1}`,
				},
				id: `id-${i}`,
			}));

			const result = getFaqSchemaItems(accordions);

			expect(result).toHaveLength(10);
			result.forEach((item, index) => {
				expect(item.name).toBe(`Question ${index + 1}`);
				expect(item.acceptedAnswer.text).toBe(`Answer ${index + 1}`);
			});
		});
	});

	describe('utility > getFaqSlicesScriptMeta', () => {
		beforeEach(() => {
			mockEmbedStructuredData.mockReturnValue({
				scriptAsyncText: '',
				src: undefined,
				dangerouslySetInnerHTML: {
					__html: '<script type="application/ld+json">...</script>',
				},
				id: 'faq-schema',
				type: 'application/ld+json',
			});
		});

		it('should create FAQ schema and call embedStructuredData with correct parameters', () => {
			const blocks = {
				blockData: {
					title: 'Frequently asked questions about Istanbul cruises',
					useFaqSchema: true,
					layout: 'single-column',
					items: [
						{
							title: 'How long do Bosphorus cruises last?',
							richText: {
								markdown:
									'Sightseeing cruises are usually 1.5 hours.',
							},
							id: '6936c3d04fe8eee3f564784b',
						},
						{
							title: 'Where do cruises depart from?',
							richText: {
								markdown:
									'Popular departure points include Eminonu.',
							},
							id: '6936c44a4fe8eee3f564784c',
						},
					],
				},
				hideBlock: false,
				id: '6931e3e435597d99ff6384a3',
				blockName: 'FAQs about Istanbul cruises',
				blockType: 'accordion',
			};

			const result = getFaqSlicesScriptMeta(blocks);

			expect(mockEmbedStructuredData).toHaveBeenCalledWith({
				id: 'faqSlicesMetadataScript',
				type: 'application/ld+json',
				scriptAsString: expect.stringContaining(
					'"@context":"https://schema.org"',
				),
			});

			const callArgs = mockEmbedStructuredData.mock.calls[0][0];
			const parsedScript = JSON.parse(callArgs.scriptAsString);

			expect(parsedScript).toEqual({
				'@context': 'https://schema.org',
				'@type': 'FAQPage',
				mainEntity: [
					{
						'@type': 'Question',
						name: 'How long do Bosphorus cruises last?',
						acceptedAnswer: {
							'@type': 'Answer',
							text: 'Sightseeing cruises are usually 1.5 hours.',
						},
					},
					{
						'@type': 'Question',
						name: 'Where do cruises depart from?',
						acceptedAnswer: {
							'@type': 'Answer',
							text: 'Popular departure points include Eminonu.',
						},
					},
				],
			});

			expect(result).toEqual({
				scriptAsyncText: '',
				src: undefined,
				dangerouslySetInnerHTML: {
					__html: '<script type="application/ld+json">...</script>',
				},
				id: 'faq-schema',
				type: 'application/ld+json',
			});
		});

		it('should handle null blocks', () => {
			getFaqSlicesScriptMeta(null);

			expect(mockEmbedStructuredData).toHaveBeenCalledWith({
				id: 'faqSlicesMetadataScript',
				type: 'application/ld+json',
				scriptAsString: expect.any(String),
			});

			const callArgs = mockEmbedStructuredData.mock.calls[0][0];
			const parsedScript = JSON.parse(callArgs.scriptAsString);

			expect(parsedScript.mainEntity).toEqual([]);
		});

		it('should handle undefined blocks', () => {
			getFaqSlicesScriptMeta(undefined);

			expect(mockEmbedStructuredData).toHaveBeenCalledWith({
				id: 'faqSlicesMetadataScript',
				type: 'application/ld+json',
				scriptAsString: expect.any(String),
			});

			const callArgs = mockEmbedStructuredData.mock.calls[0][0];
			const parsedScript = JSON.parse(callArgs.scriptAsString);

			expect(parsedScript.mainEntity).toEqual([]);
		});

		it('should handle blocks without blockData', () => {
			const blocks = {
				id: 'test-id',
				blockType: 'accordion',
			};

			getFaqSlicesScriptMeta(blocks);

			const callArgs = mockEmbedStructuredData.mock.calls[0][0];
			const parsedScript = JSON.parse(callArgs.scriptAsString);

			expect(parsedScript.mainEntity).toEqual([]);
		});

		it('should handle blocks with blockData but missing items', () => {
			const blocks = {
				blockData: {
					title: 'FAQ without items',
					useFaqSchema: true,
				},
				id: 'test-id',
			};

			getFaqSlicesScriptMeta(blocks);

			const callArgs = mockEmbedStructuredData.mock.calls[0][0];
			const parsedScript = JSON.parse(callArgs.scriptAsString);

			expect(parsedScript.mainEntity).toEqual([]);
		});

		it('should handle blocks with null items', () => {
			const blocks = {
				blockData: {
					items: null,
				},
			};

			getFaqSlicesScriptMeta(blocks);

			const callArgs = mockEmbedStructuredData.mock.calls[0][0];
			const parsedScript = JSON.parse(callArgs.scriptAsString);

			expect(parsedScript.mainEntity).toEqual([]);
		});

		it('should handle blocks with empty items array', () => {
			const blocks = {
				blockData: {
					title: 'FAQ with empty items',
					items: [],
				},
			};

			getFaqSlicesScriptMeta(blocks);

			const callArgs = mockEmbedStructuredData.mock.calls[0][0];
			const parsedScript = JSON.parse(callArgs.scriptAsString);

			expect(parsedScript.mainEntity).toEqual([]);
		});

		it('should always include correct schema context and type', () => {
			const blocks = {
				blockData: {
					items: [
						{
							title: 'Test question',
							richText: { markdown: 'Test answer' },
							id: 'test-id',
						},
					],
				},
			};

			getFaqSlicesScriptMeta(blocks);

			const callArgs = mockEmbedStructuredData.mock.calls[0][0];
			const parsedScript = JSON.parse(callArgs.scriptAsString);

			expect(parsedScript['@context']).toBe('https://schema.org');
			expect(parsedScript['@type']).toBe('FAQPage');
			expect(parsedScript).toHaveProperty('mainEntity');
		});

		it('should pass id and type to embedStructuredData', () => {
			const blocks = {
				blockData: {
					items: [],
				},
			};

			getFaqSlicesScriptMeta(blocks);

			expect(mockEmbedStructuredData).toHaveBeenCalledWith(
				expect.objectContaining({
					id: 'faqSlicesMetadataScript',
					type: 'application/ld+json',
				}),
			);
		});

		it('should return the value from embedStructuredData', () => {
			const mockReturnVal = {
				scriptAsyncText: '',
				src: undefined,
				dangerouslySetInnerHTML: {
					__html: '<script id="custom">test</script>',
				},
				id: 'custom',
				type: 'application/ld+json',
			};
			mockEmbedStructuredData.mockReturnValue(mockReturnVal);

			const blocks = {
				blockData: {
					items: [],
				},
			};

			const result = getFaqSlicesScriptMeta(blocks);

			expect(result).toBe(mockReturnVal);
		});

		it('should handle complex real-world accordion structure', () => {
			const blocks = {
				blockData: {
					title: 'Frequently asked questions about Istanbul cruises',
					useFaqSchema: true,
					layout: 'single-column',
					items: [
						{
							title: 'How long do Bosphorus cruises in Istanbul last?',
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
													text: 'Sightseeing cruises are usually 1.5 hours, while dinner cruises take 3 hours.',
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
									direction: null,
									format: '',
									indent: 0,
									type: 'root',
									version: 1,
								},
								markdown:
									'Sightseeing cruises are usually 1.5 hours, while dinner cruises take 3 hours.',
							},
							id: '6936c3d04fe8eee3f564784b',
						},
					],
				},
				hideBlock: false,
				required: false,
				suggested: false,
				singleUse: false,
				fixed: false,
				id: '6931e3e435597d99ff6384a3',
				blockName: 'FAQs about Istanbul cruises',
				blockType: 'accordion',
			};

			getFaqSlicesScriptMeta(blocks);

			const callArgs = mockEmbedStructuredData.mock.calls[0][0];
			const parsedScript = JSON.parse(callArgs.scriptAsString);

			expect(parsedScript.mainEntity).toHaveLength(1);
			expect(parsedScript.mainEntity[0].name).toBe(
				'How long do Bosphorus cruises in Istanbul last?',
			);
		});

		it('should stringify JSON correctly with proper escaping', () => {
			const blocks = {
				blockData: {
					items: [
						{
							title: 'Question with "quotes"',
							richText: {
								markdown:
									'Answer with \'apostrophes\' and "quotes"',
							},
							id: 'test-id',
						},
					],
				},
			};

			getFaqSlicesScriptMeta(blocks);

			const callArgs = mockEmbedStructuredData.mock.calls[0][0];

			// Should be valid JSON
			expect(() => JSON.parse(callArgs.scriptAsString)).not.toThrow();
		});

		it('should handle blocks with additional properties', () => {
			const blocks = {
				blockData: {
					title: 'FAQ Title',
					useFaqSchema: true,
					layout: 'two-column',
					customProperty: 'custom value',
					items: [
						{
							title: 'Q',
							richText: { markdown: 'A' },
							id: '1',
						},
					],
				},
				hideBlock: false,
				customField: 'test',
			};

			getFaqSlicesScriptMeta(blocks);

			// Should only include schema-relevant data
			const callArgs = mockEmbedStructuredData.mock.calls[0][0];
			const parsedScript = JSON.parse(callArgs.scriptAsString);

			expect(parsedScript).not.toHaveProperty('customProperty');
			expect(parsedScript).not.toHaveProperty('customField');
		});

		it('should call embedStructuredData exactly once', () => {
			const blocks = {
				blockData: {
					items: [
						{ title: 'Q1', richText: { markdown: 'A1' }, id: '1' },
					],
				},
			};

			getFaqSlicesScriptMeta(blocks);

			expect(mockEmbedStructuredData).toHaveBeenCalledTimes(1);
		});

		it('should handle multiple FAQ items correctly', () => {
			const items = Array.from({ length: 10 }, (_, i) => ({
				title: `Question ${i + 1}`,
				richText: {
					markdown: `Answer ${i + 1}`,
				},
				id: `id-${i}`,
			}));

			const blocks = {
				blockData: {
					items,
				},
			};

			getFaqSlicesScriptMeta(blocks);

			const callArgs = mockEmbedStructuredData.mock.calls[0][0];
			const parsedScript = JSON.parse(callArgs.scriptAsString);

			expect(parsedScript.mainEntity).toHaveLength(10);
			parsedScript.mainEntity.forEach((entity: any, index: number) => {
				expect(entity.name).toBe(`Question ${index + 1}`);
				expect(entity.acceptedAnswer.text).toBe(`Answer ${index + 1}`);
			});
		});

		it('should handle blocks object with minimal structure', () => {
			const blocks = {};

			getFaqSlicesScriptMeta(blocks);

			const callArgs = mockEmbedStructuredData.mock.calls[0][0];
			const parsedScript = JSON.parse(callArgs.scriptAsString);

			expect(parsedScript.mainEntity).toEqual([]);
		});
	});
});
