import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateMaintananceRequestDto } from './dto/create-maintanancerequest-dto';
import { UpdateMaintananceRequestDto } from './dto/update-maintanancerequest-dto';
import { Status } from 'generated/prisma/enums';
import { AdminMaintenanceRequestUpdateDto } from './dto/admin-maintenacerequest-dto';

  const maintenanceRequestSelect = {
  id: true,
  title: true,
  description: true,
  category: true,
  status: true,
};


@Injectable()
export class MaintanancerequestService {


    constructor(private prisma : PrismaService ) {}





  async getMaintananceRequests(userId?: number, status?: Status) {
  return this.prisma.maintenanceRequest.findMany({
    orderBy: {
      createdAt: 'desc',
    },
    where : {
      userId,
      status
    }
  });
}
    
    
    
        //  get owned request
    
          async getMaintananceRequest(userId : number) {
            return this.prisma.maintenanceRequest.findMany({
              where : {
                userId,
              }
            })
          }
    
    
          //   create maintenancerequest
          
async createMaintananceRequest(
  createMaintananceRequestDto: CreateMaintananceRequestDto,
  userId: number,
  
) {
   const { hostelId, ...requestData } = createMaintananceRequestDto;
  return this.prisma.maintenanceRequest.create({
    data: {
      ...requestData,
      user: {
        connect: {
          id: userId,
        },
      },
      hostel: {
        connect: {
          id: hostelId,
        },
      },
    },
  });
}
    
    
 //   update mrequest
    
 
async editMaintananceRequest(
  id: number,
  updateMaintananceRequestDto: UpdateMaintananceRequestDto,
  userId: number,
) {
  const mainRequest = await this.prisma.maintenanceRequest.findFirst({
    where: {
      id,
      userId,
    },
  });

  if (!mainRequest) {
    throw new NotFoundException('Request not found');
  }

  const result = await this.prisma.maintenanceRequest.updateMany({
    where: {
      id,
      userId,
    },
    data: updateMaintananceRequestDto,
  });

  if (result.count === 0) {
    throw new NotFoundException('Request not found');
  }

  return this.prisma.maintenanceRequest.findFirst({
    where: {
      id,
      userId,
    },
  });
}


// Admin update

async editMaintenanceRequestStatus(
  id: number,
  dto: AdminMaintenanceRequestUpdateDto,
) {
  const updateRequest = await this.prisma.maintenanceRequest.update({
    where: {
      id,
    },
    data: dto,
    select: maintenanceRequestSelect,
  });

  return updateRequest;
}
    
    
    
            // delete 
        
async deleteMaintananceRequest(id: number, userId: number) {
  const result = await this.prisma.maintenanceRequest.deleteMany({
    where: {
      id,
      userId,
    },
  });

  if (result.count === 0) {
    throw new NotFoundException('Request not found');
  }

  return {
    message: `Maintenance request with ID ${id} successfully deleted`,
  };
}


async deleteAllUsersMaintananceRequest(id: number) {
  try {
    const deletedRequest =
      await this.prisma.maintenanceRequest.delete({
        where: {
          id,
        },
      });

    return {
      message: `Maintenance request with ID ${id} successfully deleted`,
      deletedRequest,
    };
  } catch (error) {
    if (error.code === 'P2025') {
      throw new NotFoundException(
        `Maintenance request with ID ${id} does not exist`,
      );
    }

    throw error;
  }
}

// find one

async findOneMaintenanceRequest(id: number) {
  const result = await this.prisma.maintenanceRequest.findUnique({
    where: {
      id,
    },
  });

  if (!result) {
    throw new NotFoundException('Maintenance Request not found');
  }

  return result;
}

}
