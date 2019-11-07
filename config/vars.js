const { projectDir, isDev, isProd } = require('./util');

module.exports = {
	SRC_DIR: projectDir('src'),
	RELEASE_VERSION: process.env.RELEASE_VERSION || '',

	DIST_URL_PATH: process.env.DIST_URL_PATH || 'dist/client',
	DIST_URL_EMBED_PATH: process.env.DIST_URL_PATH || 'widget/latest',
	DIST_URL_SVG_PATH: 'dist/svg',

	LOG_ENV: process.env.LOG || (isProd() ? 'disable' : 'enable'),

	CLIENT_CHUNK_BASENAME: `[name]${isDev() ? '' : '-[chunkhash:8]'}`,
	SERVER_CHUNK_BASENAME: `[name]${isDev() ? '' : '-[chunkhash:8]'}`,

	development: {
		BASE_URL: process.env.BASE_URL || 'https://www.localhost.com',
		BASE_HOST: process.env.BASE_HOST || 'www.localhost.com',
		API_BASE_URL: process.env.API_BASE_URL || 'https://www.localhost.com',
		API_CDN_BASE_URL:
			process.env.API_CDN_BASE_URL || 'https://api.localhost.com',
		API_BASE_URL_INTERNAL:
			process.env.API_BASE_URL_INTERNAL || 'https://www.localhost.com',
		CDN_BASE_URL: 'https://www.localhost.com',
		GCLOUD_PROJECT: 'local-headout-web',
		GOOGLE_APPLICATION_CREDENTIALS: {
			type: 'service_account',
			project_id: 'local-headout-web',
			private_key_id: '666ac210cb89cdec166a5435fe5eda144df54dcd',
			private_key:
				'-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCkkBz2rptLw4Vc\ntGkHGZsF9t1ajy0G30DlQdGYlY7m4QjRk+Rl8Q+7VjN9zq7C0YS8cK3Te6MSObyq\nSdTlAfZHMdYk8fHta7LrRZKyEg3TX4OKcZ7zTumCJ/Uy3kSOnG3lcfhI7eGiFKAs\nIyfad725dyq5S4kT4jq8p2AZBrOpuUojlePjk3kQBTusneeWTao7MkgFhTcahIpx\n9OvtUHcUn57nGGUkEIs9FYfLk1wbBNVkRgCX1X8r842jNX6B/3bQkJejphOuKiWU\ny35SDcP8WAEPX2ZIkAhoIX5ibwUNQD/sQZ+pVjUqHAKH7y6eiMn9+s7WewErSZfp\n14TEORG9AgMBAAECggEACBElz6nrjvaSDmNXAAlvTLGMqah5ypZzIJ9DXmQmfIbs\n3xPi5GRsIwDXcVlfvnPK5U9Da38/aotOBlhW3rW5PvA10TB9wue+qO3g173ZflJ2\nU6O86QHQoe1s2wYuUiy07m8nKVwP7YQZU1CTNDsedShe/cpdeTi5LGUAFE9Ry1tn\nwcgpTpL1TQ8Vyxmdy7OPGogjdLar+Mm3G5O5pUdJMx+qV0auZB0ALtjcFWaB4CBH\nlzbIZx+fpwvOBi7Ob8s9SCDnWRAk6VjMayIzdPKv72Z66qrLww7kPrHGVD/Xhq07\nrdKoPY4p7umJjAj6WJtM7j3D5t8byIT08qdq1okXeQKBgQDcVY4URvpHe+OX+gEr\nCuK1qjvlHNbtGqIldHvnqn0P+cX2tdddUY0b0lNs4BqhzGAmYoCtwGHiU5VnLnc0\nNMh5BXNrkTnZkhK1vUQ345UngB6dbOijZ1GZZcFcP0wZML4V2NE7rUHrvCb1plSS\n5hc8BknU7bw+wszMUeGV+Eqm/wKBgQC/M3LtMh5iFCCP69HXX3u7L6X1g4Y7l9da\nbAIwbrzJj/iC0zKpJZfdLm7/6Z5KU5JFweMaYRdh4NuKpagWq9pP6z0WdBp4/q86\nZ9B8Gbp3c5XMTUcFxf4oOq80hBKGMhUTCumcwZyWla6txZ6P6Dq3Hw2chW5HZ6G0\nhB3eYqWjQwKBgD7hD6YLx3tFCOOjTlgJSD/N8D/nZhLOaf3Ea2PmzMAVaQCKTobs\nMhgBgxtsLU2FdN8fd1eespCTh+ylXxGACsI24wSMsnS78ij5dZF5mmRmdNY6cX3I\ni4n6dx8rVT1PIsA7WyLrxAdRb9DlAffWQEU6CjIBEpranvWkXHufGzbjAoGBAIv5\n83pZRcsR5yDWSQK+wYuxf3M1PdFlAWEOT6/7cjSyNQI58g3JGtvvgY3TD3JkqmJt\nZoDKcd7TSoa/bkZiu+nkUw2cJEFOWySMGiKwh0WqFhHCxWshn0b+Z4Qv6IvcIHeX\ndp2vVJ8dqAtJ8SJzpoCnuERNnwWhhc3tJxzG5XKXAoGBANZ/crMyoPdKyCuZQOVD\nGh0QhbW62BbWsKUYgAV/VWU4fJcwk8kuzu5HmGdARlA7NhQPsl742+vWt+F0DtGS\nLXH+0GfITxu+rowMfugypx+LCiulnfTUgV/myKkZtmq10rRuM2IwStFySFRjYfRl\nevXAzJVdLzQQJt5CHCS6B+b2\n-----END PRIVATE KEY-----\n', // eslint-disable-line max-len
			client_email:
				'stackdriver@local-headout-web.iam.gserviceaccount.com',
			client_id: '103591647337626253602',
			auth_uri: 'https://accounts.google.com/o/oauth2/auth',
			token_uri: 'https://accounts.google.com/o/oauth2/token',
			auth_provider_x509_cert_url:
				'https://www.googleapis.com/oauth2/v1/certs',
			client_x509_cert_url:
				'https://www.googleapis.com/robot/v1/metadata/x509/stackdriver%40local-headout-web.iam.gserviceaccount.com',
		},
	},

	test: {
		BASE_URL: process.env.BASE_URL || 'https://www.test-headout.com',
		BASE_HOST: process.env.BASE_HOST || 'www.test-headout.com',
		API_BASE_URL:
			process.env.API_BASE_URL || 'https://www.test-headout.com',
		API_CDN_BASE_URL:
			process.env.API_CDN_BASE_URL || 'https://api.test-headout.com',
		API_BASE_URL_INTERNAL:
			process.env.API_BASE_URL_INTERNAL ||
			'http://calipso.test-headout.internal/calipso',
		CDN_BASE_URL: 'https://assets-web.test-headout.com',
		GCLOUD_PROJECT: 'test-headout-web',
		GOOGLE_APPLICATION_CREDENTIALS: {
			type: 'service_account',
			project_id: 'test-headout-web',
			private_key_id: '1bebcc5e7b497bc638b799c18bb4cccdbe9fed27',
			private_key:
				'-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDAR/oDnpGLGqPv\nqDxts48s2yvOQRXIwSTnTNxrDHSLrBGSqihFg2oG2Mo6vy8mrxD43Xm+NzbeadhL\nDMUKDVEDc0R7FhsElHvTiW1SJ2yf09hsMhEo8AJ/+rAn/Acftx064SQORudyC4nf\ncRFagyy80e/RsTXT17VeoayatA6c5rXRNnSP7l1mPjONA1RoXynqtGMy61318np+\nYx4Cj+K56lHMsP3co3hoaIv4q+EHz0LukGPU07BKO7ep1y6m1Xex3QEeFzcgS047\nC6vUevfXFdKI9EHTY5FhzZbtAX6sRw7Z3J7RiGd9FMtxmnK2EHngt58dcxOfoJuF\n7mxGzRfvAgMBAAECggEATtbUUNqaE567PB9Pk61tlbdR+VJfc76Z+ordz7i+KqzF\nUc0aERKGjUMjfD36v9JFU70/1zn9cemVSYR1YB9Aqfj/ybYxIsodEYnGPMq0c74h\nfY9z0MTESaRIyURByYPD5On+Zio1aOIJSIgsVN/3Hn635dNS3kcSczg4NQCCA1ux\nh4Hcdx42YPIcvxuOxiHNfCoASJGaD3401Ywc4x7puXUan9TTHAPNfCi3Z2ARPH0W\nRoUYNLdCNiQVN3UaFyiDfk7LYcTZv/siFYG5q3VeuaI/cn1ZNVyEIEBUfPHYTyaP\nWQF3TaPG/RehvyhM7ES6YyQhgltWL34TtwFzxDTLLQKBgQDkvfKRbFfIcs9NR+eU\nCmGqy0q13lhSSl7ufByFRBjSF8CI/OfHLK8ZCv/m2WhM8XxPPvZnoOmCWhOE4GHN\nV0drKGzLLinpj7pLHBA/ZxcF5KrwxfxNqM5dpeJ4ywuSjRj3LSGbj042GU+6s61H\nRDiCMb7pg1xljwPl1F2YWGXxUwKBgQDXMb9OuInTURYyvCI0/OlCr1M6RP6PLq1b\nUdR68R8BWVFpE8ZO+jxtu1APeVN5EFfGU+XGDdw2vLHxfCZr3mdgzt33p67Pxi88\n4ETUrq1mYQO/nX3zjzP2QULRwOXwTdprHWHX7zlfVYVyYmH8oRXwIUT3JEzpNYME\nyNVaCLhfdQKBgQDhLpFOUi802Ll1ZdT3ayTs44af9cxS7n34Htxg4UHiCZn0Aa0W\n6clSSP7VPq+sF4r95IjkSYe3WH+grtf5MvPO7RP1DXQbRu/poy3njNAgcBVMREv2\nE7lcfcKukYzJ7/dk1dwg7PnczhwsO1fZMbLDkL9V2IisPhdjOSYOpO9umwKBgQCk\nwJqF63Thy1/iYfUSelsfydk/cFkwR/1DQAgcRASH5NkWSKR4DM88976YyjulIWUC\nG3N8SVpCsf7OMk28Ih8ll9uK4t9MhZ/ezJkF9+Ib0sSq7Cnk0ctniplcu4GPlBtY\nDLu/NZDIM1Kiuz3ny3BfUylYyXr0xRpVDGmDr89wjQKBgB0CM2SU+L1ng599JQBE\nMexBxIK2YN7UkA6iGTP87X7aX+06F4YvVjTlB9SctIaQPfZVpVCc9iVeBky1boL8\n7Lqp7AyYZaULEVCDzhjJYLwstCkLUgaznyAwPpoFJAdFIe7rhEbzcikLj6cJH3vd\nKQlnwcJES3vWOHe5r61LthxF\n-----END PRIVATE KEY-----\n', // eslint-disable-line max-len
			client_email:
				'stackdriver@test-headout-web.iam.gserviceaccount.com',
			client_id: '110465681751551489930',
			auth_uri: 'https://accounts.google.com/o/oauth2/auth',
			token_uri: 'https://accounts.google.com/o/oauth2/token',
			auth_provider_x509_cert_url:
				'https://www.googleapis.com/oauth2/v1/certs',
			client_x509_cert_url:
				'https://www.googleapis.com/robot/v1/metadata/x509/stackdriver%40test-headout-web.iam.gserviceaccount.com',
		},
	},
	stage: {
		BASE_URL: process.env.BASE_URL || 'https://www.stage-headout.com',
		BASE_HOST: process.env.BASE_HOST || 'www.stage-headout.com',
		API_BASE_URL:
			process.env.API_BASE_URL || 'https://www.stage-headout.com',
		API_CDN_BASE_URL:
			process.env.API_CDN_BASE_URL || 'https://api.stage-headout.com',
		API_BASE_URL_INTERNAL:
			process.env.API_BASE_URL_INTERNAL ||
			'http://calipso.stage-headout.internal/calipso',
		CDN_BASE_URL: 'https://assets-web.stage-headout.com',
		GCLOUD_PROJECT: 'test-headout-web',
		GOOGLE_APPLICATION_CREDENTIALS: {
			type: 'service_account',
			project_id: 'test-headout-web',
			private_key_id: '1bebcc5e7b497bc638b799c18bb4cccdbe9fed27',
			private_key:
				'-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDAR/oDnpGLGqPv\nqDxts48s2yvOQRXIwSTnTNxrDHSLrBGSqihFg2oG2Mo6vy8mrxD43Xm+NzbeadhL\nDMUKDVEDc0R7FhsElHvTiW1SJ2yf09hsMhEo8AJ/+rAn/Acftx064SQORudyC4nf\ncRFagyy80e/RsTXT17VeoayatA6c5rXRNnSP7l1mPjONA1RoXynqtGMy61318np+\nYx4Cj+K56lHMsP3co3hoaIv4q+EHz0LukGPU07BKO7ep1y6m1Xex3QEeFzcgS047\nC6vUevfXFdKI9EHTY5FhzZbtAX6sRw7Z3J7RiGd9FMtxmnK2EHngt58dcxOfoJuF\n7mxGzRfvAgMBAAECggEATtbUUNqaE567PB9Pk61tlbdR+VJfc76Z+ordz7i+KqzF\nUc0aERKGjUMjfD36v9JFU70/1zn9cemVSYR1YB9Aqfj/ybYxIsodEYnGPMq0c74h\nfY9z0MTESaRIyURByYPD5On+Zio1aOIJSIgsVN/3Hn635dNS3kcSczg4NQCCA1ux\nh4Hcdx42YPIcvxuOxiHNfCoASJGaD3401Ywc4x7puXUan9TTHAPNfCi3Z2ARPH0W\nRoUYNLdCNiQVN3UaFyiDfk7LYcTZv/siFYG5q3VeuaI/cn1ZNVyEIEBUfPHYTyaP\nWQF3TaPG/RehvyhM7ES6YyQhgltWL34TtwFzxDTLLQKBgQDkvfKRbFfIcs9NR+eU\nCmGqy0q13lhSSl7ufByFRBjSF8CI/OfHLK8ZCv/m2WhM8XxPPvZnoOmCWhOE4GHN\nV0drKGzLLinpj7pLHBA/ZxcF5KrwxfxNqM5dpeJ4ywuSjRj3LSGbj042GU+6s61H\nRDiCMb7pg1xljwPl1F2YWGXxUwKBgQDXMb9OuInTURYyvCI0/OlCr1M6RP6PLq1b\nUdR68R8BWVFpE8ZO+jxtu1APeVN5EFfGU+XGDdw2vLHxfCZr3mdgzt33p67Pxi88\n4ETUrq1mYQO/nX3zjzP2QULRwOXwTdprHWHX7zlfVYVyYmH8oRXwIUT3JEzpNYME\nyNVaCLhfdQKBgQDhLpFOUi802Ll1ZdT3ayTs44af9cxS7n34Htxg4UHiCZn0Aa0W\n6clSSP7VPq+sF4r95IjkSYe3WH+grtf5MvPO7RP1DXQbRu/poy3njNAgcBVMREv2\nE7lcfcKukYzJ7/dk1dwg7PnczhwsO1fZMbLDkL9V2IisPhdjOSYOpO9umwKBgQCk\nwJqF63Thy1/iYfUSelsfydk/cFkwR/1DQAgcRASH5NkWSKR4DM88976YyjulIWUC\nG3N8SVpCsf7OMk28Ih8ll9uK4t9MhZ/ezJkF9+Ib0sSq7Cnk0ctniplcu4GPlBtY\nDLu/NZDIM1Kiuz3ny3BfUylYyXr0xRpVDGmDr89wjQKBgB0CM2SU+L1ng599JQBE\nMexBxIK2YN7UkA6iGTP87X7aX+06F4YvVjTlB9SctIaQPfZVpVCc9iVeBky1boL8\n7Lqp7AyYZaULEVCDzhjJYLwstCkLUgaznyAwPpoFJAdFIe7rhEbzcikLj6cJH3vd\nKQlnwcJES3vWOHe5r61LthxF\n-----END PRIVATE KEY-----\n', // eslint-disable-line max-len
			client_email:
				'stackdriver@test-headout-web.iam.gserviceaccount.com',
			client_id: '110465681751551489930',
			auth_uri: 'https://accounts.google.com/o/oauth2/auth',
			token_uri: 'https://accounts.google.com/o/oauth2/token',
			auth_provider_x509_cert_url:
				'https://www.googleapis.com/oauth2/v1/certs',
			client_x509_cert_url:
				'https://www.googleapis.com/robot/v1/metadata/x509/stackdriver%40test-headout-web.iam.gserviceaccount.com',
		},
	},

	production: {
		BASE_URL: process.env.BASE_URL || 'https://www.headout.com',
		BASE_HOST: process.env.BASE_HOST || 'www.headout.com',
		API_BASE_URL: process.env.API_BASE_URL || 'https://www.headout.com',
		API_CDN_BASE_URL:
			process.env.API_CDN_BASE_URL || 'https://api.headout.com',
		API_BASE_URL_INTERNAL:
			process.env.API_BASE_URL_INTERNAL ||
			'http://calipso.headout.internal/calipso',
		CDN_BASE_URL: 'https://assets-web.headout.com',
		GCLOUD_PROJECT: 'headout-web',
		GOOGLE_APPLICATION_CREDENTIALS: {
			type: 'service_account',
			project_id: 'headout-web',
			private_key_id: 'cd06e35b9b006cc33b30c5288f2fe5a53db5085a',
			private_key:
				'-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDKmjNBMuY0teY4\ndv7bXeFj+RtXwJaHYMfcSJ8fuWIsCf/wULhNAurvDiju7fKCU39h3C34p5p5GyDF\nGxruiqcgz92+yJ5bf4fCL4bp3EqOjzeA8xe8VIIEClQfksiv6yIdTJDCs45wR705\n487bfQceBTasfEr7S0QNo2e6EmFPw7HLI5ZHXtSwTRS+SlR39pl5CFWmnsSa8+5Z\nZfCpnVTYJmdMonX8ks29YKe1fA/d55qznO1rGiSNkVqBD08/5NxiKbxX0SSj3mQ0\nVllfuuwNEhWIAHTomhkp4afM5R63A1t1Owxz/HZbiLEJzREJJhX+4CQVAkAVeA6U\noxWd+JpnAgMBAAECggEAFuXsqw7Eo+p3FaSlU0e+BJ2P8JAMs0pF7Gisy1oZdV6/\n9Xo6CkItKU2RZMex4/bp67aF35eZxtxBDOXuWk2DbBryNfDYrQCx6EmU1vOV3Zzk\nKgfPg/KNK0W7kkH1uqQ5m9QefFLs41XIVjWgGIB+AG+YaVA27UXpcB0qyQXwx6Hj\n5s92C9fU37q9KnfMCuxSn4ya/1vx9CNoB3jGZMNZ4E6DR7kVbNM0HjMVOzE3Lu3+\nnePi+m3QTQgsn+/EAU7hncGkF6JFBn0Y22Tc0ooNjJU4wsEUkVcFefhhliaBV1/4\nxS1BSh4AGmvxSogX/xJLi/pHf7YfUZmmm6IiJUgWQQKBgQD0od5iwYCiLABSvuBB\nJQzrLQOQKm68VDqzNjuFea/PQs6oIsC5R/syG8LPjdmdkXV84HSge6Z7e3V47wG3\nFfr17xzLmVfcXSfsm5gEUv8Gj9XVXCYoyvEQmGb/LOoONOlxL6dGHXN/wicHraVO\nc4I4y//cPn2scgVr3aaK9a3HoQKBgQDUBFh9474HrNq1B6Qw4kwp01rqVE4f+5us\nvx2irM8M+WLSIUNnaOob8hqznQag4g7e0o1u5he8MFWK0PoRpXEb5Qbc3Ie01/AJ\nDPwfFbCXdgUT96t0b2D6bsiuIu6+UvuHuw1hyNsTIffyVpyzBqW+XC7/BC/u/sLq\na8EReBIFBwKBgC8GZq9pLwb9mlpNouIi8ybKEmNGJN9C+b21cR+pUqhu2Tbs50s2\nkQ0C1SH8zJZDfegxZXnsCwa1ptFGcHf3W7Sm8EwbAA62QZR0HHbIVYm3YI2RFyzE\nRi7AfRwUUDHG7hD57hfGVYt7kPEi6iH4hlHQtTBrOtFJYc1oYDlaHLvBAoGAeimu\n24rYOg/tTRYEE26xOABiiFbfVSpi/tx4NP2hp/YibLVh4zneew+7NvcplJXsv5NO\njzHhRzwKbhwPmw9a5xnGJIilYRxzYKOsujSDNiJ4tpKkpkhu9p3S4BOcwOmLqR+s\njEVxhcqy1V32mGkiI1d2dNZy0CDXKr+/1VL7/w0CgYEAnj+8ZvGu1Xo2m9xJ9AHR\nwn+Zc575rEHylp+mh2VXq0ugygv+XoXgOcqhWf+6qGviCxG/D3J0R1LaduDdrXhB\nzDbQzXCnsgs/RFWl7u9QVL796v61ESEtLDhDKoXJIuInTNuA9SzhseK6Ef+oHbbz\n+u54mwII307+pRHCn1SKiHc=\n-----END PRIVATE KEY-----\n', // eslint-disable-line max-len
			client_email: 'stackdriver@headout-web.iam.gserviceaccount.com',
			client_id: '109556579165504407865',
			auth_uri: 'https://accounts.google.com/o/oauth2/auth',
			token_uri: 'https://accounts.google.com/o/oauth2/token',
			auth_provider_x509_cert_url:
				'https://www.googleapis.com/oauth2/v1/certs',
			client_x509_cert_url:
				'https://www.googleapis.com/robot/v1/metadata/x509/stackdriver%40headout-web.iam.gserviceaccount.com',
		},
	},
};

// Export environment specific vars.
module.exports = Object.assign(
	module.exports,
	module.exports[process.env.NODE_ENV || 'production'],
);
