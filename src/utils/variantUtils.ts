/**
 * Cleans up the variant information by removing empty lines and adding HTML tags if necessary.
 *
 * @param variantInfo The variant information to be cleaned up.
 * @returns The cleaned up variant information.
 */
export function cleanupVariantInfo(variantInfo: string) {
	const emptyLinesTrimmedVariantInfo = variantInfo?.replace(
		/^\s*[\r\n]/gm,
		'',
	);
	const finalVariantInfo = emptyLinesTrimmedVariantInfo
		?.trim()
		?.startsWith('<li>')
		? `<ul>${emptyLinesTrimmedVariantInfo}</ul>`
		: emptyLinesTrimmedVariantInfo;
	return finalVariantInfo;
}
