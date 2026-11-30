import { prisma } from "@/app/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { AuthError,requireAdmin } from "@/app/lib/auth";

//find all

export async function GET(request: NextRequest) {

    try {

        await requireAdmin(request)

        const registrations = await prisma.summerCampRegistration.findMany()

        if(!registrations){
            return NextResponse.json({
                message:"no registrations found",
            }, {status: 404})
        }

        return NextResponse.json({
            message:"registrations fetched successfully",
            data: registrations
        }, {status: 200})
        
    } catch (error) {
        if(error instanceof AuthError){
            return NextResponse.json({
                error:error.message
            }, {status: 401})
        }
        console.log("get all summer camp error", error)
        return NextResponse.json({
            message:"failed to get summer camp",
        }, {status: 500})
        
    }

}

export async function DELETE(request: NextRequest) {
    try {
        await requireAdmin(request);

        let ids: string[] = [];
        const { searchParams } = new URL(request.url);
        const idParam = searchParams.get("id");
        const idsParam = searchParams.get("ids");

        if (idsParam) {
            ids = idsParam.split(",").map((s) => s.trim()).filter(Boolean);
        } else if (idParam) {
            ids = [idParam];
        } else {
            try {
                const body = await request.json();
                if (Array.isArray(body.ids)) {
                    ids = body.ids.filter(Boolean);
                } else if (body.id) {
                    ids = [body.id];
                }
            } catch {}
        }

        if (ids.length === 0) {
            return NextResponse.json(
                { success: false, message: "Registration ID(s) required" },
                { status: 400 },
            );
        }

        await prisma.summerCampRegistration.deleteMany({
            where: {
                OR: [{ id: { in: ids } }, { registrationId: { in: ids } }],
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: `${ids.length} summer camp registration(s) deleted successfully`,
            },
            { status: 200 },
        );
    } catch (error: any) {
        if (error instanceof AuthError) {
            return NextResponse.json(
                { success: false, message: error.message },
                { status: 401 },
            );
        }

        console.error("Delete summer camp error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to delete summer camp registration" },
            { status: 500 },
        );
    }
}
