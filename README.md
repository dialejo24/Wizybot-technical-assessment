# Wizybot Chatbot API

API de chatbot impulsada por IA para soporte al cliente y ventas, construida con NestJS y OpenAI. El chatbot puede buscar productos y convertir monedas usando OpenAI Function Calling.

---

## Stack Tecnológico

- **NestJS** — Framework de Node.js
- **TypeScript** — Tipado estático
- **OpenAI Chat Completions API** — LLM con Function Calling
- **Open Exchange Rates API** — Conversión de monedas en tiempo real
- **Swagger** — Documentación automática de la API

---

## Prerrequisitos

- Node.js v18 o superior
- npm v8 o superior
- API Key de OpenAI — [Obtener aquí](https://platform.openai.com/api-keys)
- App ID de Open Exchange Rates — [Obtener aquí](https://openexchangerates.org/account/app-ids)

---

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/wizybot-chatbot.git
cd wizybot-chatbot
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```bash
cp .env.example .env
```

Abre `.env` y completa con tus credenciales:

```bash
# Servidor
PORT=3000

# OpenAI - https://platform.openai.com/api-keys
OPENAI_API_KEY=tu_api_key_aqui

# Open Exchange Rates - https://openexchangerates.org/account/app-ids
OPEN_EXCHANGE_RATES_APP_ID=tu_app_id_aqui
OPEN_EXCHANGE_RATES_BASE_URL=https://openexchangerates.org/api
```

### 4. Iniciar el servidor de desarrollo

```bash
npm run start:dev
```

Deberías ver:

```
Application running on: http://localhost:3000
Swagger docs: http://localhost:3000/api/docs
```

---

## Documentación de la API

La documentación interactiva de Swagger está disponible en:

```
http://localhost:3000/api/docs
```

---

## Endpoints

### `POST /chatbot/message`

Envía un mensaje al chatbot. El chatbot puede buscar productos y convertir monedas.

**Cuerpo del Request:**

```json
{
  "message": "Estoy buscando un teléfono",
  "sessionId": "id-de-sesion-opcional"
}
```

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `message` | string | ✅ | La consulta del usuario |
| `sessionId` | string | ❌ | ID de sesión de una respuesta anterior. Omitir para iniciar una conversación nueva |

**Respuesta:**

```json
{
  "response": "Aquí hay algunos teléfonos que podrían interesarte...",
  "sessionId": "550e8400-e29b-41d4-a716-446655440000"
}
```

| Campo | Tipo | Descripción |
|---|---|---|
| `response` | string | La respuesta en lenguaje natural del chatbot |
| `sessionId` | string | Úsalo en tu próximo request para mantener el historial de conversación |

---

## Ejemplos de Requests

### Usando cURL

**Iniciar una conversación nueva:**
```bash
curl -X POST http://localhost:3000/chatbot/message \
  -H "Content-Type: application/json" \
  -d '{"message": "I am looking for a phone"}'
```

**Continuar una conversación:**
```bash
curl -X POST http://localhost:3000/chatbot/message \
  -H "Content-Type: application/json" \
  -d '{"message": "What colors does it come in?", "sessionId": "tu-session-id-aqui"}'
```

**Convertir monedas:**
```bash
curl -X POST http://localhost:3000/chatbot/message \
  -H "Content-Type: application/json" \
  -d '{"message": "How many Canadian Dollars are 350 Euros?"}'
```

## Tests

```bash
# Correr todos los tests
npm run test

# Correr en modo watch
npm run test:watch

# Ver cobertura de código
npm run test:cov
```