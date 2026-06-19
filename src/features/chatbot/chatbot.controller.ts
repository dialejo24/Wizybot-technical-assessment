import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ChatbotService } from './chatbot.service';
import { ChatRequestDto } from './dto/chat-request.dto';
import { ChatResponseDto } from './dto/chat-response.dto';

@ApiTags('chatbot')
@Controller('chatbot')
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @Post('message')
  @ApiOperation({
    summary: 'Send a message to the chatbot',
    description:
      'Sends a user enquiry to the AI chatbot. The chatbot can search for products and convert currencies.',
  })
  @ApiResponse({
    status: 201,
    description: 'Chatbot response generated successfully',
    type: ChatResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid request body' })
  async sendMessage(@Body() dto: ChatRequestDto): Promise<ChatResponseDto> {
    const response = await this.chatbotService.processMessage(dto.message, dto.sessionId);
    return  response;
  }
}