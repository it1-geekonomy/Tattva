import { PartialType } from '@nestjs/swagger';
import { CreateBlogBlockDto } from './create-blog-block.dto';

export class UpdateBlogBlockDto extends PartialType(CreateBlogBlockDto) {}
