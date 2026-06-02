import { S3Client, PutBucketCorsCommand } from "@aws-sdk/client-s3";
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const s3Client = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
    },
});

async function setCors() {
  console.log(`Configurando CORS para o bucket: ${process.env.R2_BUCKET_NAME}...`);
  const command = new PutBucketCorsCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    CORSConfiguration: {
      CORSRules: [
        {
          AllowedHeaders: ["*"],
          AllowedMethods: ["GET", "PUT", "POST", "DELETE", "HEAD"],
          AllowedOrigins: ["*"], 
          MaxAgeSeconds: 3600,
        },
      ],
    },
  });
  
  try {
    await s3Client.send(command);
    console.log("CORS configurado com sucesso no bucket!");
  } catch (err) {
    console.error("Erro ao configurar CORS:", err.message);
  }
}

setCors();
