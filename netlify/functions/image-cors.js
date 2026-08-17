// 带 CORS 的图片接口：响应头包含 Access-Control-Allow-Origin: *
// 图片由 scripts/gen-images.js 生成并内嵌为 base64
const IMAGE_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAPAAAACgCAIAAAC9uXYyAAAE8klEQVR4nO3SRa5eRwCEUa8rzFmHwwwOMzM6DA465KB3+CLneXBbyqDrKlKqf53St4AanBNHZge0E//3AbP/ckDbQQ1oO6gBbQc1oO2g9m+gT16y6dKjm8Zu3nTL2K1jt226feyO4y672J1jd226e+yesXs33bft8qP7xx4Ye3DTqbGHxh7e9MhxV1zs0bHHNj0+9sTYk2NPbXr6yqFnxp7d9NzY82MvjL143FUXemns5bFXNr069trY65veuHrozbG3xt7e9M7Yu2PvHXfNhd4fO/1PIWiaaS7WHIKmmeZuzQlommmu1zwNmmaaV9D8wSRommleQvMe0DTTXKs5Bk0zzc2aM9A001yuOQBNM839mj+cBE0zzUtojkHTTHOz5gw0zTSXaw5A00xzv+aPJkHTTPMSmveAppnmWs0xaJppbtacgaaZ5nLNAWiaae7X/PEkaJppXkLzHtA001yrOQZNM83NmjPQNNNcrjkATTPN/Zo/uXYONM00L6E5Bk0zzc2aM9A001yuOQBNM839mj+dBE0zzUto3gOaZpprNcegaaa5WXMGmmaayzUHoGmmuV/zZ5OgaaZ5Cc0JaJpprtc8DZpmmlfQnIGmmeZyzQFommnu1/z5JGiaaV5C8x7QNNNcqzkGTTPNzZoz0DTTXK75i3nQNNPcr3kWNM00L6E5Bk0zzc2aM9A001yuOQBNM839mr+cBE0zzUto3gOaZpprNcegaaa5WXMGmmaayzUHoGmmuV/zmUnQNNO8hOY9oGmmuVZzDJpmmps1n7kuAU0zzeWaA9A009yv+atJ0DTTvITmGDTNNDdrzkDTTHO55gA0zTT3a/56EjTNNC+hOQdNM83FmkPQNNPcrTkBTTPN9ZqnQdNM8wqav5kETTPNS2jeA5pmmms1x6BpprlZcwaaZprLNQegaaa5X/O3k6BppnkJzXtA00xzreYYNM00N2vOQNNMc7nm7+ZB00xzv+ZZ0DTTvITmGDTNNDdrzkDTTHO55gA0zTT3a/5+EjTNNC+heQ9ommmu1RyDppnmZs0ZaJppLtccgKaZ5n7NZydB00zzEprPXp+DppnmWs0xaJppbtacgaaZ5nLNAWiaae7X/MMkaJppXkJzDJpmmps1Z6BpprlccwCaZpr7Nf84CZpmmpfQnICmmeZ6zdOgaaZ5Bc0ZaJppLtccgKaZ5n7NP02CppnmJTTvAU0zzbWaY9A009ysOQNNM83lmgPQNNPcr/nnSdA007yE5hg0zTQ3a85A00xzueYANM0092v+ZRI0zTQvoXkPaJpprtUcg6aZ5mbNGWiaaS7XHICmmeZ+zecmQdNM8xKa94CmmeZazTFommlu1nzuhgQ0zTSXaw5A00xzv+ZfJ0HTTPMSmveAppnmWs0xaJppbtacgaaZ5nLNv82Dppnmfs2zoGmmeQnNMWiaaW7WnIGmmeZyzQFommnu1/z7JGiaaV5C8x7QNNNcqzkGTTPNzZoz0DTTXK45AE0zzf2a/5gETTPNS2jeA5pmmms1x6BpprlZcwaaZprLNQegaaa5X/Ofk6BppnkJzTFommlu1pyBppnmcs0BaJpp7tf81yRommleQvMe0DTTXKs5Bk0zzc2aM9A001yuOQBNM839ms9PgqaZ5iU0n78xB00zzbWaZ0GbLTug7aAGtB3UgLaDGtB2UAPaDmp/A8yYFbZ2Uk9MAAAAAElFTkSuQmCC';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    },
    body: IMAGE_BASE64,
    isBase64Encoded: true,
  };
};
