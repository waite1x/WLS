using Microsoft.AspNetCore.Mvc;
namespace WLS.Orders.Backend;

[ApiController]
[Route("api/orders")]
public sealed class OrdersController(OrderService service) : ControllerBase
{
    [HttpGet]
    public ActionResult<Order[]> Get() => service.List();

    [HttpPost]
    public ActionResult<Order> Create(CreateOrder input)
    {
        if (string.IsNullOrWhiteSpace(input.Name) || input.Amount <= 0)
            return BadRequest("订单名称及金额无效");
        return Ok(service.Create(input));
    }

    [HttpPost("{id:int}/approve")]
    public IActionResult Approve(int id) => service.Approve(id) ? NoContent() : NotFound();
}
