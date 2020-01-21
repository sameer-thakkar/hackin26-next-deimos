/**
 *
 * @author pulkit
 */

const EmbedScript = ({
	id,
	scriptAsString,
	scriptSrc,
	scriptAsync,
	type,
	isServer,
}) => {
	if (!isServer) {
		const script = document.createElement('script');
		script.innerHTML = scriptAsString || '';
		// Not working with ternary, may be I can't assign ''
		if (id) {
			script.id = id;
		}
		if (scriptSrc) {
			script.src = scriptSrc;
		}
		if (type) {
			script.type = type;
		}
		script.defer = !(scriptAsync === false);
		document.body.appendChild(script);
		return script;
	}
	const typeText = type ? `type="${type}"` : '';
	const idText = id ? `id="${id}"` : '';
	const scriptSrcText = scriptSrc ? `src="${scriptSrc}"` : '';
	const scriptAsStringText = scriptAsString || '';
	const scriptAsyncText = scriptAsync ? 'defer' : '';

	const script = `<script ${idText} ${scriptAsyncText} ${scriptSrcText} ${typeText}>${scriptAsStringText}</script>`;
	return script;
};

export default EmbedScript;
