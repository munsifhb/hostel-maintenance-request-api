import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req, Request } from '@nestjs/common';
import { MaintanancerequestService } from './maintanancerequest.service';
import { CreateMaintananceRequestDto } from './dto/create-maintanancerequest-dto';
import { UpdateMaintananceRequestDto } from './dto/update-maintanancerequest-dto';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from 'src/auth/roles.decorator';
import { RolesGuard } from 'src/auth/roles.guard';
import { Status } from 'generated/prisma/enums';
import { AuthenticatedRequest } from 'src/auth/types/authenticated-request';
import { AdminMaintenanceRequestUpdateDto } from './dto/admin-maintenacerequest-dto';

@Controller('maintanancerequest')
export class MaintanancerequestController {
  constructor(
    private maintanancerequestService: MaintanancerequestService,
  ) {}

  // Public: Get all requests
@UseGuards(JwtAuthGuard)
@Get()
async getMaintananceRequests(
  @Query('status') status: Status | undefined,
  @Req() req: AuthenticatedRequest,
) {
  const user = req.user as {
    sub: number;
    username: string;
    role: string;
  };

  if (user.role === 'ADMIN') {
    return this.maintanancerequestService.getMaintananceRequests(
      undefined,
      status,
    );
  }

  return this.maintanancerequestService.getMaintananceRequests(
    user.sub,
    status,
  );
}

  // USER: Create request
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('USER')
  @Post()
  async createMaintanancerequest(
    @Body() hostel: CreateMaintananceRequestDto,
    @Request() req,
  ) {
    return this.maintanancerequestService.createMaintananceRequest(
      hostel,
      req.user.sub,
    );
  }

  // USER: Edit own request
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('USER')
  @Patch(':id')
  async editMaintanancerequest(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateHostelDto: UpdateMaintananceRequestDto,
    @Request() req,
  ) {
    return this.maintanancerequestService.editMaintananceRequest(
      id,
      updateHostelDto,
      req.user.sub,
    );
  }

  // Admin update 
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id/status')
    async adminRequestUpdate(
      
      @Param('id', ParseIntPipe) id: number, 
      
      @Body() dto: AdminMaintenanceRequestUpdateDto,  
    ) {
      return this.maintanancerequestService.editMaintenanceRequestStatus(id, dto);
    }

  // USER: Delete own maintenance request
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('USER')
@Delete(':id')
async deleteMaintanancerequest(
  @Param('id', ParseIntPipe) id: number,
  @Request() req,
) {
  return this.maintanancerequestService.deleteMaintananceRequest(
    id,
    req.user.sub,
  );
}

  // ADMIN: Delete any request
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  async deleteAllUsersMaintanancerequest(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.maintanancerequestService.deleteAllUsersMaintananceRequest(id);
  }
}