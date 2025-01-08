export const affirmQueryFixture = {
	date: '2025-04-01',
	'pax.adult': '4',
	'pax.infant': '0',
	'pax.senior': '0',
	'pax.youth': '0',
	time: '12:00:00',
	tourId: '60487',
	variantId: '61462',
	redirect: 'AFFIRM',
	secureId:
		'zE5XNUPmhWY22HT6TGQs5IIqbv5VGOhb7RbTAi15F6s9VyYutzE9Q4tSTfcjdD7SXGOdFXWCRD4x96zI_7nSkg==',
	redirectResult:
		'X3XtfGC9!H4sIAAAAAAAA/4VUYXObOBD9Kx4+FyoQAuGZmxsMtuvYcR3s5HqZznhkscQkWFAhnPo6+e8nOfY5aadz3+Dt09vdp139sLgEpiCPldW3POT5tuvaXrRCUR+hPsH31gdLQl5K4GrBDjsQKmWKWf0fFuPfOo3LmPO6E2qSW31CoxCj6IPFdgYyLN5JCYIftPztMtVqe1Z1YPU9Pwjoi2Y25R3ItqyF1Q/MyaapSs6UBiaiqI+J8gOIWbmRTB7Mv2A7LfAK249sz2wtYlcngs5w1rNc6rgOsl50Hh0UeVLnx5NFUcqdZvIt8Ke6U8mWCQGVDv0FG43vQHINqVNrGv8ELNfEieDr2+UbRgYFmP6MrBvS0PdRpMO1LB9KwapF27xlZONRcnd1M134ZLZKR1gzG1Zl0HaV+ol671+Nbq6y8XS5mAbzI1XCtw5aFed5aexh1X838d4z52TF3c8+XMqeCAUP8njCudgVmNLhO/BOwWorAVINFqxqwfrlYs5J5v9zGRIaPWB2LWxV7kBb+EbybH+sFOya4wRZm5ywiPLcRigH22eU2hviIjtA4cYPA2CYe26IPRp6AfH05yh0iRcPXBoP3cRNQjcgKSFJkAzjAPkxHvijKPZJmJI4oQEeeB5O8ZDoAwH2Ukp/44o6NKav5NMwmX6+Xa3Hw/kwmyTWi2lJdVLcSjMvW6Watv/149eP52babd00ILUFe3COtji83v0SvwCntcqOqn8+NGX+x3iRpuGIjjD13UGQpqmpsoVKLyHkAzPJb6f4pGiql4yr17sc6qSmL7gQZjVnlWkKxAV8N8AoRC7F5BJdKv04mOp09Pn52dm+roHpqHce9941K/NeXfTUFnrXZat6g5oZiadSnBau6TbO3nNWSzodzOYrPL2a32TYc5J0zeIZexzePz2GXxR9bteV+48S2Jfj8ejpjq8zuT/8nc3ur98Zv2CS7drT27BudZGd/rM4031UFeSGrLQXpXg474j5hYbJ114QsklIIQrdqEChV9ANivTgIMYKHBGck0K/goS4Pic4DHPmY0A2cvVL8i85jkHGMgUAAA==TpB5kgj8DeshhU3X9Kj05/Cv2xoLnBfQhhZs6gw1aJE=',
	id: '9379',
	slug: ['checkout'],
};

export const idealQueryFixture = {
	date: '2024-12-02',
	'pax.adult': '1',
	'pax.child': '0',
	'pax.infant': '0',
	'pax.student': '0',
	time: '10:15:00',
	tourId: '36887',
	variantId: '36900',
	redirect: 'IDEAL_CHECKOUT',
	secureId:
		'ikCqjJIvverYU23ftP_Oassf973I1w3OP6MBOzixVea89uZ9ghSWGQC9VsfFpG2MCQHhxhLwVj4pvyMxsBUkjw==',
	'cko-session-id': 'sid_enm2l3guz47enhk2z6a73ibpqe',
	id: '9379',
	slug: ['checkout'],
};

export const threeDSQueryFixture = {
	date: '2025-04-01',
	'pax.adult': '1',
	'pax.infant': '0',
	'pax.senior': '0',
	'pax.youth': '0',
	time: '10:00:00',
	tourId: '60487',
	variantId: '61462',
	redirect: '3DS_FAILURE',
	secureId:
		'Rg8VhcHbf1CdLmcm8n6XUCvU-9Juxoeygcw2ek3Izj1i5K2rxIi3P97ejwQcx8LWdZS8in8Pi3u_IrrQXFVt9w==',
	'cko-session-id': 'sid_vjrzfcje2oruthh2ee75mi4xwe',
	id: '9379',
	slug: ['checkout'],
};

export const threeDSWhenFailFromPGQueryFixture = {
	date: '2025-04-01',
	'pax.adult': '1',
	'pax.infant': '0',
	'pax.senior': '0',
	'pax.youth': '0',
	time: '10:00:00',
	tourId: '60487',
	variantId: '61462',
	redirect: '3DS_FAILURE',
	secureId:
		'Rg8VhcHbf1CdLmcm8n6XUCvU-9Juxoeygcw2ek3Izj1i5K2rxIi3P97ejwQcx8LWdZS8in8Pi3u_IrrQXFVt9w==',
	id: '9379',
	slug: ['checkout'],
	'localized-error-message':
		"Sorry, we couldn't authenticate this payment. Please try with a different card or payment method.",
};

export const fpxQueryAuthorizedFixture = {
	date: '2024-12-04',
	'pax.adult': '1',
	'pax.child': '0',
	'pax.senior': '0',
	redirect: 'FPX_ONLINE_BANKING',
	redirectResult:
		'Ab02b4c0!BQABAgBxc8mfkNeN1XyDXaSAeorAtBoQ43sUO3xVJ5YwfR5BeXbXU9CZn1h9yJ71PJTpNVRfi7z26hYv34Zk9gSmakne89kzC+XIBr/q7de+IX1U2o3yyP0g8+i5IBDSEuICGEiu+bSvhbo0LOsbA0o7K925kGLRG0j1+qvcoYsCXye8OeuiV7sL1XNqDIOOm/HpfPVv+LRYTW8mWs7EtnSmbQeXdb9WTD/u2iLgry81sLf0VFH5PS65P5hMuBHQDaEzCzyvvoeLpcuTjuMGZt5iDdpnnQpPDo++tj3Oh31HM3o9YxwegKnpzDa998IhP89h7j379V+OH1DQltfEjJpWRv2wkoPp+tWmP3urPOg5Ws3ujUfiEg46SAjv719ANd9gNzE/Y7yEmO7F8EFkRGh9ihQvVu0RbLwRMDk/NlblzIJH/PEJAg7ReodZojt5zKfuQXVBUgvbpZGQJdC1tobfqeu4/qO6ME9Y6GALvajA8ShFTsNzGrpU33y7xFSiV7wyC2d2PHN0gGJpSl1wSNC+MUBntqF8cgi+/JTs7CpqlpsKBViFAA4hKjEdfkPc5nFNs8yVND+f2gIGi530EtzmgAnWgNMJSz3Z6Mm4bfNNB3mSHFPO7M0/9vJrcswM4+2M5vbqRTZLcqZK9pyOV0NHTdSlVurydrTYVKnAiYmIIZ2O1AyVSdMlSS3yOWqyBNgASnsia2V5IjoiQUYwQUFBMTAzQ0E1MzdFQUVEODdDMjRERDUzOTA5QjgwQTc4QTkyM0UzODIzRDY4REFDQzk0QjlGRjgzMDVEQyJ9dM96qyhPpTPiAz1U0ZmQoGn/0bNMEMuKP4hvKXEnXop5HpL9cPWqjEdr+2Zp7/xmZqi/VfywqWDr5GZRHkkIF9bQWYfQAZ/5hp7BgKFoytS1M2wk2yrI/vdoYBn8Vq0M0w8PwvrwujMIho4ZJn4U3qSsIRqiRlJJSjzWjXxTa8WNnHUIBavmVQuERJCuoXyfNQHFgyj3gAcDZBvH/JYg4o4hTw2ArrlCO/yi+cSeVtlDLPP2LFXBRGrjGgsyDaL0A6Y6bL1YjfaitVH6qMgpRYyVR2FAG92o1/mJPB1XjiM/sK/I5KpRHVuWT2ZMKixk/00+4fzJFsvpX5YJywduWS0rh351AWb22UF0D4lBdGJCR+hrYW2u2+M5YLPt8A==',
	resultCode: 'authorised',
	secureId:
		'EvRxRbCL9o73jecTAiWelKRdybCiEznQVgkk1XDrY6leB-XAGiwobMCeBtF_IbeqWGF__0bZeuagSWwW29kxeA==',
	time: '10:30:00',
	tourId: '41367',
	type: ['complete', 'complete'],
	variantId: '41410',
	id: '9379',
	slug: ['checkout'],
};

export const fpxQueryCancelledFixture = {
	date: '2024-12-04',
	'pax.adult': '1',
	'pax.child': '0',
	'pax.senior': '0',
	redirect: 'FPX_ONLINE_BANKING',
	redirectResult:
		'Ab02b4c0!BQABAgBEmh/cMXi7aG9HDDBEvGFIF0K10tV/Rfs2Px5uv8nzazF8ERwdFUiF9P9XZKE+7bHGbcrtzky/Z6b5WUqtOYNN9bNMOD1l+NlZ5/UefMD9KvpBK3dsomZhaigA4J148yGDiBSs3WU3svtH/wY7IQ/0JxuCDw4LDlJ6Rpxs5Qc4TCP5Ho4q9gqdMzrdb26VMNUHGHvOaRT53A0PhH3G/ENsutSAMSLHElg3Sepp6L/s+qQtLrDv6ow5l+bRqM7wISPfCFyMvWqfjS215nvjtVB/BP/nDGPLnHWXC5ULpkNxK9UnTv0hRq5He7Fi0Aawtosp9NxbQ1fqLZ7Vr8MODDJbEzBH9YPd93C7KBhPr8l3rHWcvWOfiHoEw9jJ67+ht72RqBOzHEZWx0OEmuzK95+7zUj5+11nW0n7XkytlbUF62dz6aybcOwO3MvSIKAOJvk5Oh1YGMbSDU74VZ/k6ti2VGj4fseyx9B8DPpsk7u3bqQ+PQK8OA2MLfvVxN/gkDq2sDbPDrFRSYy5640rsP7/wJEu3R1cMtU8ucHr7mkiXYWkxrfDcrWwikIiXG3DbZfzfN7AfRDnbsSVFqLu3ubT0HVqbdF8taB8P1/qIVAKpQb3X7X/s2LfAKwgIBIqYvAFWfgYkSCDHR8wk+NrXvNJuVYNZzs0MeSmLjrzj+IqGgy3hxRnkOMzvg+U61YASnsia2V5IjoiQUYwQUFBMTAzQ0E1MzdFQUVEODdDMjRERDUzOTA5QjgwQTc4QTkyM0UzODIzRDY4REFDQzk0QjlGRjgzMDVEQyJ9ydwkxQLSh30wl63nx+nrwqrW5xXW++m+OArQnGoxqlrnPOg28W8lMAdxgPs4S6dUdDrinrPtWOwZVDjxqf2p9xnw4qg3UW9QqV/lMHQSWuR3D5qOGYdNb0APKip4TMMuWUyuBWJeYmTigTgNEv0hDcGZUzQaxxS1PlAobsiqzrddNW4ijIN3FKupcmiBeziNaAg1aG1xWrgqcHEwbG5knKAk1queT+HQ8SKrPuVtG0gIhx1rCB6AwfkkNSW0f94gruqNeF+KpfX2AkpCTj6cb6vVff9QZJrKVYlwd7JjoQ==',
	resultCode: 'cancelled',
	secureId:
		'f4MCAJF_7DEqrn_TR3eoqR50CqzqMKlP6zWxWZ4olsVQ1oclp5HNQaC2JTxGz0eNLd471YpR9vBklnizAZN_EA==',
	time: '10:30:00',
	tourId: '41367',
	type: 'complete',
	variantId: '41410',
	id: '9379',
	slug: ['checkout'],
};

export const fpxQueryErrorFixture = {
	date: '2024-12-04',
	'pax.adult': '1',
	'pax.child': '0',
	'pax.senior': '0',
	redirect: 'FPX_ONLINE_BANKING',
	redirectResult:
		'Ab02b4c0!BQABAgAlajB/28p69Q7oxOrhI7AJTliZ3e6Z0kl3WhjayHhOZenAiY5lCJQeUUL+3gxyQ/4J316zH2Qv/7v8J+wME99YxGCQemJoyQ52ltyMHLcGVaq2dmU5BMH5Z8ZAOwSceOJAIZv1QYHi3aKsoe2jL7vRvxQRRDznDkGVcuMENB7sAGfpsCFA/0SE5t+nSE/ep4D7bmXQJr9rO41Xh/NDVYL24EUhsOrpBKwWyw3d/WkXDHaQ8vAN+HK5tuW9o2LAobapPCLGRsSy1s9TjvjAHO820NT+mAgDJePBINTrqw8U2Vq92rwyWtYm60iqVPAvOc1fFNRBU1dSC+7366xEicoVyvsOUvr5d6YqkNP+diVLHHiageR1Cdc50n5qz6on/8HH7EqVH3MVmo5hnZ9wVWLZ6xl3cJrgfya2+0G59tz5xMt2QfpCamFFd0Xc47mwzkMPCEqp8mOT+pCyJqtxIZvJcCPexWLBAdF6QIj+ZS/2QaODP1ekAgbrerEPvImuUjfrObUgaRT3CbNgme7GEqq8YHCW9FzCYW6/+CcK70+nvGIVU77GjMbo0HmPpDn3qp9gUNNaUIaFo6S17Hs2oSz0ADhSsIdCsIKLAwrUW6Z3obUVwgyKFcwK+VqDMO15O1zPdhUDPa5UgdtN8/Jf/2dzX0IENgANlaUyS8Ry4BfKpgw9WtE9HpB8taf4HncASnsia2V5IjoiQUYwQUFBMTAzQ0E1MzdFQUVEODdDMjRERDUzOTA5QjgwQTc4QTkyM0UzODIzRDY4REFDQzk0QjlGRjgzMDVEQyJ9xVTnFIkV7f4kSCSB2GZz61g67+5FV5mG5kZIXdbpZYtgRpq/e6QpUODKyjSZDP1YiWYcBg8KpsGo2cGHhetUrLsOWhRWUWuiKOn0EJqRHg4c2x+Zh4akWGWP0C7xLi6xq650PIumtAiqWM8umNEjqfDaGW2D7ikRLgc/2V4AgqpayFmZC4M5qUEAxkppNqr3EBmiGhGYCYmWQfwAZHB3lqwOnCybBVBcIAbH3NWjz03vtpYVojZw81zZA0+1ftUv/VkXRdHveU8Qdqnbf1zgXcz+/gAWb3W+Iw==',
	resultCode: 'error',
	secureId:
		'WVxjYPgHtj4ok33TnqNLtWfPQY8v2vgCd1TN9-YzFRamKw-t9LzyEBPLfqlAwxfp7rRbYZDS6uq449qSYHZgfA==',
	time: '10:30:00',
	tourId: '41367',
	type: ['complete', 'complete'],
	variantId: '41410',
	id: '9379',
	slug: ['checkout'],
};

export const fpxQueryRefusedFixture = {
	date: '2024-12-04',
	'pax.adult': '1',
	'pax.child': '0',
	'pax.senior': '0',
	redirect: 'FPX_ONLINE_BANKING',
	redirectResult:
		'Ab02b4c0!BQABAgCTbhjRGCw7Bt7B9p1ukgiiasitHfKHSFYOfALrGf0nkxn8ur6+xbn1rxMVODG5+IYEiHauj6ccP4JlXfAXcMebUaVgkHGzt9ofrC0Rh7/3Ey9lpBzZPME5sN2mIgpYX3cg4wL43TY983r0MjDYRdU7VmdJFciIXS4pMtJ/xYd6w1id6KU3sNotlYDIaSIgICs2eMpirWI5htM9Huj0Vov9X9oaebA/SPP5GXpkcRfx7rEPRzN4CjtrwHUZHiqsSW/sqdu0luEjSxna98vLfYyRGvoYbIf2XDHCyhmbz1kqwiofvrN8TkGzq2lGNHED9+Ngt6+aBzAc32IdBgiWp2SS2Twz2AInGgAdiKfPMODSjJ3xt19pR15Ahl/SFzPabzRC25QADWMTgZDAOCEWfnyR2e6Tgx49yJWKCvPPhecC9hvQNmB13ecZYpt1DsSv3PnLKgu6H951lhiqcE1UPrxRMxUs2C6Vg+DQb/UquMdI3LQmyrCa1fO8Gf2PMbrOstQfidGXUV7hYbSFDIMcP3/DBhxTamEPk1eLqtzLEEucA1V4Nr2vvY36WvYjrDYNWbU22lsCSMH4RVctfKQD/MvduM+l5Q14zLzOzHCTDhBDM3bbBHHX+tsEHyETXj9/yZCmQTlSw7Kd4IFigLsT8rl9jeWGtP29Gf/Elxa60fpYXwxF1GUinugNVeLMInIASnsia2V5IjoiQUYwQUFBMTAzQ0E1MzdFQUVEODdDMjRERDUzOTA5QjgwQTc4QTkyM0UzODIzRDY4REFDQzk0QjlGRjgzMDVEQyJ9TLzVJ44DbDLBNcOjS6ak/T3WVrg+ybcdQIrP4tSeCg4div9WDmOirtigjgOBZUnYoryzi5UeFrde+T4iIpyu4gSN99bjrBt+hmiQbxBo43hXTupY+14H46Tg+/O3z8Wjvm9DnqjsYJVxkpLZ9NcaHmXhjQUvVDcltzndUJiv3S6/Y/rwN/fWPZlKicuHTZ/0YFJEhpv8kSLt/c8QGMmVuV58dhDO/IxlFhP66+0SxkBOw73a5xTDwSsobUW9ocl3KTE/A1O7QTbwAy34ZmpVmTquv6H839Xz2Ss=',
	resultCode: 'refused',
	secureId:
		'bsjcPXcWo7wDymnOP82d7jpC8oIi4Ze2lAfPvdAgmBza0K6OE0P6rCeglOG-d_XRfD4VYSBQDKPB23j5Q4lrAQ==',
	time: '10:30:00',
	tourId: '41367',
	type: ['complete', 'complete', 'complete'],
	variantId: '41410',
	id: '9379',
	slug: ['checkout'],
};

export const fpxQueryPendingFixture = {
	date: '2024-12-04',
	'pax.adult': '1',
	'pax.child': '0',
	'pax.senior': '0',
	redirect: 'FPX_ONLINE_BANKING',
	redirectResult:
		'Ab02b4c0!BQABAgCBN/HOEm3XRmzye2hPJ050qjJvd06QLQND2YjPyDwOf1bfGfli4e8lhghoKksN6m2S7id02UbOt6ciqM5KOFKS/vF/Cos/sCAPcLSb7tA0KwHultFriCaMcgioHlpL1vmJhXh2Gz/HWsxm31QjEmQ0BH1LuLFJdn7PucBLZlvdcn+Pt14DGooNKmucrxkyS3B9ZckgtI/WaJnJUKOyzFoUDu/K7HNDb/8vp3zoEucddN0gdiac0sXvZzHgUdlJICMsPG1cJpkp9/GMJ+1O0aB+sZ8JRGvC4PhUB6ELJhOPw9uy9AvoN9idI8mRoLsuHy9JNzttDDGTKM/AzqtDDeNBpmEXJqJCtL9I6I6mUMWcMavvI8W9PLaxQYaoQppSeXUvRyUHOd7i1gb3v59N7Q2bEp7FCIhhrQZJULkFwEFa0P1XdNU/0OESJxbUz7f2EMsPXB6DwZD37C14VoLPYeSjjwMwis6oiGFgRRTN8LB6fdwZtGiv6s9QYmcEICbjIt+m0UDVR6IEJ8XxVDdLxu2LlX2d8ZGMQMdfvULp/7QYdsPB/+zaY1st6aNaCg3YLPzT2wW1X1DqA0SELsBFPRnqaBqHbWGO8dTEmc9DU4cIgMzovxrgMQRSo31MCAAQ9L9ir6hzuSEfA3ZlwMO3JacD0EjM2AbZRFcxIX4HRNBylgzdcV3d55E0V9EO17sASnsia2V5IjoiQUYwQUFBMTAzQ0E1MzdFQUVEODdDMjRERDUzOTA5QjgwQTc4QTkyM0UzODIzRDY4REFDQzk0QjlGRjgzMDVEQyJ9czH0ePAdC81JLpd+rPiMeCXy4jMzMPbbI6xaNNmsoWLxXl276PklG32BkcnsFM0OEy//J/766x7VVtXT4OLBXDXqdl09hFxYFM9BxKAbzNAtXsGE9MCuNvUW7fDUUtHKmjE7mJ1IO3x6u2MG6O2SUXIgvlHQVMww8N7rA1b2HYuDU5De82IUfp/6abbr1gR/u6krm8RNbugRyPYUyWVip6Whq47LC/lB06IfOSqzmrBbJOXwtA690jirc/C1LYPLRyFe1YCYcZVEqjfXQudETMDry6KPR9vboPzPogWi',
	resultCode: 'received',
	secureId:
		'DhFUNtOKv7wV6Ad48egcFgQV5XLvQ3-KTnftnPjX3XhCciPiZLlbITri4KmDkQTg_ZHS9AireFeDEIPPDg_QMQ==',
	time: '10:30:00',
	tourId: '41367',
	type: ['complete', 'complete', 'complete', 'complete'],
	variantId: '41410',
	id: '9379',
	slug: ['checkout'],
};
