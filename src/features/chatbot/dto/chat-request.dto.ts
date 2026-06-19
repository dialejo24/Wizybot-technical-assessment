import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ChatRequestDto {
  @ApiProperty({
    description: 'The user message or enquiry to the chatbot',
    example: 'I am looking for a phone',
  })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({
    description:
      'Session ID to maintain conversation history. ' +
      'If not provided, a new session will be created.',
    example: 'abc123',
  })
  @IsString()
  @IsOptional()
  sessionId?: string;
}