import { sendCoralogixLog } from 'Utils/coralogix/log';
import fetch from 'Utils/fetchWrapper';

import { DEFAULT_LANG, LOG_CATEGORIES, LOG_LEVELS } from 'Constants/constants';

import { getPayloadLongFormContent } from './payloadUtils';

jest.mock('Utils/fetchWrapper');
jest.mock('Utils/coralogix/log');

describe('test > payloadUtils', () => {
	const mockFetch = fetch as jest.MockedFunction<typeof fetch>;
	const mockSendCoralogixLog = sendCoralogixLog as jest.MockedFunction<
		typeof sendCoralogixLog
	>;

	beforeEach(() => {
		jest.clearAllMocks();
	});

	describe('utility > getPayloadLongFormContent', () => {
		it('should successfully fetch longform content with only uid', async () => {
			const mockData = {
				id: 'test-id',
				blocks: [
					{
						id: 'block-1',
						blockType: 'accordion',
						blockData: { title: 'Test' },
					},
				],
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => mockData,
			} as Response);

			const result = await getPayloadLongFormContent({ uid: 'test-uid' });

			expect(mockFetch).toHaveBeenCalledWith(
				`/feapi/payload-longform/?uid=test-uid&lang=${DEFAULT_LANG}`,
			);
			expect(result).toEqual(mockData);
			expect(mockSendCoralogixLog).not.toHaveBeenCalled();
		});

		it('should fetch with draft parameter when draft is true', async () => {
			const mockData = { id: 'draft-id', blocks: [] };

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => mockData,
			} as Response);

			const result = await getPayloadLongFormContent({
				uid: 'test-uid',
				draft: true,
			});

			expect(mockFetch).toHaveBeenCalledWith(
				`/feapi/payload-longform/?uid=test-uid&draft=true&lang=${DEFAULT_LANG}`,
			);
			expect(result).toEqual(mockData);
		});

		it('should fetch with lang parameter when lang is provided', async () => {
			const mockData = { id: 'es-id', blocks: [] };

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => mockData,
			} as Response);

			const result = await getPayloadLongFormContent({
				uid: 'test-uid',
				lang: 'es',
			});

			expect(mockFetch).toHaveBeenCalledWith(
				'/feapi/payload-longform/?uid=test-uid&lang=es',
			);
			expect(result).toEqual(mockData);
		});

		it('should fetch with all parameters when all are provided', async () => {
			const mockData = { id: 'full-id', blocks: [] };

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => mockData,
			} as Response);

			const result = await getPayloadLongFormContent({
				uid: 'test-uid',
				draft: true,
				lang: 'fr',
			});

			expect(mockFetch).toHaveBeenCalledWith(
				'/feapi/payload-longform/?uid=test-uid&draft=true&lang=fr',
			);
			expect(result).toEqual(mockData);
		});

		it('should use default lang when lang parameter is not provided', async () => {
			const mockData = { id: 'default-lang-id', blocks: [] };

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => mockData,
			} as Response);

			await getPayloadLongFormContent({ uid: 'test-uid' });

			// When lang is not provided, it should use DEFAULT_LANG in the URL
			expect(mockFetch).toHaveBeenCalledWith(
				`/feapi/payload-longform/?uid=test-uid&lang=${DEFAULT_LANG}`,
			);
		});

		it('should handle draft=false by not including draft in params', async () => {
			const mockData = { id: 'no-draft-id', blocks: [] };

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => mockData,
			} as Response);

			await getPayloadLongFormContent({ uid: 'test-uid', draft: false });

			// draft=false should not add draft to params, but lang is still added
			expect(mockFetch).toHaveBeenCalledWith(
				`/feapi/payload-longform/?uid=test-uid&lang=${DEFAULT_LANG}`,
			);
		});

		it('should fetch complex longform content structure successfully', async () => {
			const mockComplexData = {
				id: 'complex-id',
				blocks: [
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
													text: 'some rich text',
													type: 'text',
												},
											],
											type: 'paragraph',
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
												'Glide along the Bosphorus.',
										},
									},
									blockType: 'card',
								},
							],
						},
						blockType: 'carousel-section',
						id: '6931e3e435597d99ff63849d',
					},
				],
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => mockComplexData,
			} as Response);

			const result = await getPayloadLongFormContent({
				uid: 'complex-uid',
			});

			expect(result).toEqual(mockComplexData);
			expect(result.blocks[0].blockType).toBe('carousel-section');
		});

		it('should handle HTTP 404 error and log to Coralogix', async () => {
			new Error('HTTP error! status: 404');

			mockFetch.mockResolvedValueOnce({
				ok: false,
				status: 404,
			} as Response);

			const result = await getPayloadLongFormContent({
				uid: 'not-found-uid',
			});

			expect(result).toHaveProperty('error');
			expect(mockSendCoralogixLog).toHaveBeenCalledWith({
				title: 'Error fetching Payload LFC',
				severity: LOG_LEVELS.ERROR,
				methodName: 'getPayloadLongFormContent',
				metaData: {
					error: expect.any(Error),
					uid: 'not-found-uid',
					draft: false,
				},
				category: LOG_CATEGORIES.API_ERROR,
			});
		});

		it('should handle HTTP 500 error and log to Coralogix', async () => {
			mockFetch.mockResolvedValueOnce({
				ok: false,
				status: 500,
			} as Response);

			const result = await getPayloadLongFormContent({
				uid: 'error-uid',
			});

			expect(result).toHaveProperty('error');
			expect(mockSendCoralogixLog).toHaveBeenCalledWith({
				title: 'Error fetching Payload LFC',
				severity: LOG_LEVELS.ERROR,
				methodName: 'getPayloadLongFormContent',
				metaData: {
					error: expect.any(Error),
					uid: 'error-uid',
					draft: false,
				},
				category: LOG_CATEGORIES.API_ERROR,
			});
		});

		it('should handle network error and log to Coralogix', async () => {
			const networkError = new Error('Network error');
			mockFetch.mockRejectedValueOnce(networkError);

			const result = await getPayloadLongFormContent({
				uid: 'network-uid',
			});

			expect(result).toEqual({ error: networkError });
			expect(mockSendCoralogixLog).toHaveBeenCalledWith({
				title: 'Error fetching Payload LFC',
				severity: LOG_LEVELS.ERROR,
				methodName: 'getPayloadLongFormContent',
				metaData: {
					error: networkError,
					uid: 'network-uid',
					draft: false,
				},
				category: LOG_CATEGORIES.API_ERROR,
			});
		});

		it('should handle JSON parse error and log to Coralogix', async () => {
			const jsonError = new Error('Invalid JSON');
			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => {
					throw jsonError;
				},
			} as unknown as Response);

			const result = await getPayloadLongFormContent({
				uid: 'json-error-uid',
			});

			expect(result).toEqual({ error: jsonError });
			expect(mockSendCoralogixLog).toHaveBeenCalledWith({
				title: 'Error fetching Payload LFC',
				severity: LOG_LEVELS.ERROR,
				methodName: 'getPayloadLongFormContent',
				metaData: {
					error: jsonError,
					uid: 'json-error-uid',
					draft: false,
				},
				category: LOG_CATEGORIES.API_ERROR,
			});
		});

		it('should log error with draft=true when draft parameter is provided', async () => {
			mockFetch.mockResolvedValueOnce({
				ok: false,
				status: 400,
			} as Response);

			await getPayloadLongFormContent({ uid: 'test-uid', draft: true });

			expect(mockSendCoralogixLog).toHaveBeenCalledWith(
				expect.objectContaining({
					metaData: expect.objectContaining({
						draft: true,
					}),
				}),
			);
		});

		it('should handle different language codes', async () => {
			const languages = [
				'en',
				'es',
				'fr',
				'de',
				'it',
				'pt',
				'ja',
				'ko',
				'zh',
			];

			for (const lang of languages) {
				mockFetch.mockResolvedValueOnce({
					ok: true,
					status: 200,
					json: async () => ({ id: `${lang}-id` }),
				} as Response);

				await getPayloadLongFormContent({
					uid: 'test-uid',
					lang: lang as any,
				});

				expect(mockFetch).toHaveBeenCalledWith(
					`/feapi/payload-longform/?uid=test-uid&lang=${lang}`,
				);
			}
		});

		it('should handle empty response data', async () => {
			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => ({}),
			} as Response);

			const result = await getPayloadLongFormContent({
				uid: 'empty-uid',
			});

			expect(result).toEqual({});
		});

		it('should handle response with null blocks', async () => {
			const mockData = {
				id: 'null-blocks-id',
				blocks: null,
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => mockData,
			} as Response);

			const result = await getPayloadLongFormContent({
				uid: 'null-blocks-uid',
			});

			expect(result).toEqual(mockData);
		});

		it('should handle response with empty blocks array', async () => {
			const mockData = {
				id: 'empty-blocks-id',
				blocks: [],
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => mockData,
			} as Response);

			const result = await getPayloadLongFormContent({
				uid: 'empty-blocks-uid',
			});

			expect(result).toEqual(mockData);
		});

		it('should handle special characters in uid', async () => {
			const specialUid = 'test-uid-123_with_special-chars';
			const mockData = { id: specialUid };

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => mockData,
			} as Response);

			await getPayloadLongFormContent({ uid: specialUid });

			expect(mockFetch).toHaveBeenCalledWith(
				`/feapi/payload-longform/?uid=${specialUid}&lang=${DEFAULT_LANG}`,
			);
		});

		it('should handle HTTP 401 unauthorized error', async () => {
			mockFetch.mockResolvedValueOnce({
				ok: false,
				status: 401,
			} as Response);

			const result = await getPayloadLongFormContent({
				uid: 'unauthorized-uid',
			});

			expect(result).toHaveProperty('error');
			expect(mockSendCoralogixLog).toHaveBeenCalledWith(
				expect.objectContaining({
					title: 'Error fetching Payload LFC',
					severity: LOG_LEVELS.ERROR,
				}),
			);
		});

		it('should handle HTTP 403 forbidden error', async () => {
			mockFetch.mockResolvedValueOnce({
				ok: false,
				status: 403,
			} as Response);

			const result = await getPayloadLongFormContent({
				uid: 'forbidden-uid',
			});

			expect(result).toHaveProperty('error');
			expect(mockSendCoralogixLog).toHaveBeenCalled();
		});

		it('should handle timeout error', async () => {
			const timeoutError = new Error('Request timeout');
			mockFetch.mockRejectedValueOnce(timeoutError);

			const result = await getPayloadLongFormContent({
				uid: 'timeout-uid',
			});

			expect(result).toEqual({ error: timeoutError });
			expect(mockSendCoralogixLog).toHaveBeenCalledWith(
				expect.objectContaining({
					metaData: expect.objectContaining({
						error: timeoutError,
					}),
				}),
			);
		});

		it('should handle response with all block types from mockdata', async () => {
			const mockData = {
				id: 'all-blocks-id',
				blocks: [
					{ id: '1', blockType: 'accordion', blockData: {} },
					{ id: '2', blockType: 'tab-wrapper', blockData: {} },
					{ id: '3', blockType: 'richtext-block', blockData: {} },
					{ id: '4', blockType: 'card', blockData: {} },
					{ id: '5', blockType: 'carousel-section', blockData: {} },
					{ id: '6', blockType: 'grid-section', blockData: {} },
				],
			};

			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => mockData,
			} as Response);

			const result = await getPayloadLongFormContent({
				uid: 'all-blocks-uid',
			});

			expect(result.blocks).toHaveLength(6);
			expect(result.blocks.map((b: any) => b.blockType)).toEqual([
				'accordion',
				'tab-wrapper',
				'richtext-block',
				'card',
				'carousel-section',
				'grid-section',
			]);
		});

		it('should construct URL params correctly with URLSearchParams', async () => {
			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => ({}),
			} as Response);

			await getPayloadLongFormContent({
				uid: 'test-uid',
				draft: true,
				lang: 'es',
			});

			const callArgs = mockFetch.mock.calls[0][0];
			expect(callArgs).toContain('uid=test-uid');
			expect(callArgs).toContain('draft=true');
			expect(callArgs).toContain('lang=es');
			expect(callArgs).toMatch(/^\/feapi\/payload-longform\/\?/);
		});

		it('should handle consecutive successful requests', async () => {
			const mockData1 = { id: 'id-1', blocks: [] };
			const mockData2 = { id: 'id-2', blocks: [] };

			mockFetch
				.mockResolvedValueOnce({
					ok: true,
					status: 200,
					json: async () => mockData1,
				} as Response)
				.mockResolvedValueOnce({
					ok: true,
					status: 200,
					json: async () => mockData2,
				} as Response);

			const result1 = await getPayloadLongFormContent({ uid: 'uid-1' });
			const result2 = await getPayloadLongFormContent({ uid: 'uid-2' });

			expect(result1).toEqual(mockData1);
			expect(result2).toEqual(mockData2);
			expect(mockFetch).toHaveBeenCalledTimes(2);
			expect(mockFetch).toHaveBeenNthCalledWith(
				1,
				`/feapi/payload-longform/?uid=uid-1&lang=${DEFAULT_LANG}`,
			);
			expect(mockFetch).toHaveBeenNthCalledWith(
				2,
				`/feapi/payload-longform/?uid=uid-2&lang=${DEFAULT_LANG}`,
			);
		});

		it('should not call Coralogix on successful response', async () => {
			mockFetch.mockResolvedValueOnce({
				ok: true,
				status: 200,
				json: async () => ({ id: 'success-id' }),
			} as Response);

			await getPayloadLongFormContent({ uid: 'success-uid' });

			expect(mockSendCoralogixLog).not.toHaveBeenCalled();
		});

		it('should handle error metadata correctly in Coralogix log', async () => {
			const testError = new Error('Test error message');
			mockFetch.mockRejectedValueOnce(testError);

			await getPayloadLongFormContent({
				uid: 'meta-uid',
				draft: true,
				lang: 'fr',
			});

			expect(mockSendCoralogixLog).toHaveBeenCalledWith({
				title: 'Error fetching Payload LFC',
				severity: LOG_LEVELS.ERROR,
				methodName: 'getPayloadLongFormContent',
				metaData: {
					error: testError,
					uid: 'meta-uid',
					draft: true,
				},
				category: LOG_CATEGORIES.API_ERROR,
			});
		});
	});
});
