import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import sharp from 'sharp';

//minhas variaveis para conectar ao supabase
const supabaseUrl = process.env['SUPABASE_URL'];
const supabaseKey = process.env['SUPABASE_KEY'];

if (!supabaseUrl || !supabaseKey) {
  console.error('ERRO CRÍTICO: Variáveis SUPABASE_URL ou SUPABASE_KEY não encontradas.');
}

const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;


// CORS humilde
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') return res.status(405).send('Method not allowed');

  if (!supabase) {
    return res
      .status(500)
      .json({ error: 'Configuração do servidor incompleta (Supabase Keys missing).' });
  }


  // Processamento de imagem para colocar em 28x28 e grayscale
  try {
    const { imageBase64, label } = req.body as { imageBase64: string; label: string };

    if (!imageBase64 || !label) {
      return res.status(400).json({ error: 'Faltando imagem ou label.' });
    }

    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const inputBuffer = Buffer.from(base64Data, 'base64');

    const processedBuffer = await sharp(inputBuffer)
      .flatten({ background: '#ffffff' })
      .grayscale()
      .negate()
      .resize(28, 28, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 1 },
      })
      .toFormat('png')
      .toBuffer();

    const fileName = `${label}_${Date.now()}.png`;

    const { data, error } = await supabase.storage
      .from('dataset')
      .upload(fileName, processedBuffer, {
        contentType: 'image/png',
        upsert: false,
      });

    if (error) {
      console.error('Erro Supabase:', error);
      throw error;
    }

    const publicUrl = `${supabaseUrl}/storage/v1/object/public/dataset/${fileName}`;

    res.status(200).json({
      success: true,
      id: data.path,
      url: publicUrl,
    });
  } catch (error: any) {
    console.error('Erro no Handler:', error);
    res.status(500).json({ error: error.message || 'Erro interno no processamento.' });
  }
}
