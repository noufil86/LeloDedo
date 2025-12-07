import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ToolCategory } from './tool-category.entity';
import { CreateToolCategoryDto } from './dto/create-tool-category.dto';
import { UpdateToolCategoryDto } from './dto/update-tool-category.dto';

@Injectable()
export class ToolCategoryService {
  constructor(
    @InjectRepository(ToolCategory)
    private repo: Repository<ToolCategory>,
  ) {}

  // CREATE
  async create(dto: CreateToolCategoryDto) {
    try {
      // Check if category already exists
      const existing = await this.repo.findOne({
        where: { category_name: dto.category_name },
      });

      if (existing) {
        throw new BadRequestException('Category name already exists');
      }

      const category = this.repo.create({
        category_name: dto.category_name,
        description: dto.description || null,
        is_active: true,
      });
      return await this.repo.save(category);
    } catch (error) {
      if (error.code === '23505') {
        // Unique constraint violation
        throw new BadRequestException('Category name already exists');
      }
      throw error;
    }
  }

  // GET ALL
  findAll() {
    return this.repo.find();
  }

  // GET ONE
  async findOne(id: number) {
    const category = await this.repo.findOne({ where: { category_id: id } });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  // UPDATE
  async update(id: number, dto: UpdateToolCategoryDto) {
    const category = await this.findOne(id); // throws if not found
    Object.assign(category, dto);
    return this.repo.save(category);
  }

  // DELETE
  async remove(id: number) {
    const category = await this.findOne(id);
    return this.repo.remove(category);
  }

  async adminCountCategories() {
    return this.repo.count();
  }

  async adminFindAllCategories() {
    return this.repo.find();
  }
}
