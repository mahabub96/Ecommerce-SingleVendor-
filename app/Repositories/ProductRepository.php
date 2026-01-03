<?php 
namespace App\Repositories;

use PDO;
use App\Products\Product;
use App\Products\PhysicalProduct;
use App\Products\DigitalProduct;
use InvalidArgumentException;

class ProductRepository{
    private PDO $pdo;

    public function __construct(PDO $pdo){
        $this->pdo = $pdo;
    }

    public function save(Product $product): void {
        if($product instanceof PhysicalProduct){
            $type = 'physical';
            $weight = $product->getWeight();
            $downloadLink = null;
        }elseif($product instanceof DigitalProduct){
            $type = 'digital';
            $weight = null;
            $downloadLink = $product->getDownloadLink();

        }else{
            throw new InvalidArgumentException('Unknown product type!');

        }
        $stmt = $this->pdo->prepare("INSERT INTO products(name,price,type,weight,download_link,stock_status)
        VALUES (:name,:price,:type, :weight, :download_link, :stock_status)");

        $stmt->execute([
            'name'=>$product->getName(),
            'price'=>$product->getPrice(),
            'type'=>$type,
            'weight'=>$weight,
            'download_link'=>$downloadLink,
            'stock_status'=>'in_stock'
        ]);

        $product->setId((int)$this->pdo->lastInsertId());
    }

    public function find(int $id): ?Product{
        $stmt = $this->pdo->prepare("SELECT * FROM products WHERE id = :id");

        $stmt->execute(['id'=>$id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$row){
            return null;
        }

        return $this->hydrate($row);
    }

    public function findAll(): array{
        $stmt = $this->pdo->query("SELECT * FROM products");
        $products = [];

        while($row = $stmt->fetch(PDO::FETCH_ASSOC)){
            $products[] = $this->hydrate($row);
        }

        return $products;
    }
    
    public function findWithPagination(int $page = 1, int $perPage = 12): array {
        $offset = ($page - 1) * $perPage;
        
        $stmt = $this->pdo->prepare(
            "SELECT * FROM products ORDER BY created_at DESC LIMIT :limit OFFSET :offset"
        );
        $stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        
        $products = [];
        while($row = $stmt->fetch(PDO::FETCH_ASSOC)){
            $products[] = $this->hydrate($row);
        }
        
        return $products;
    }
    
    public function getTotalCount(): int {
        $stmt = $this->pdo->query("SELECT COUNT(*) as total FROM products");
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return (int)$row['total'];
    }
    
    public function updateStockStatus(int $id, string $status): void {
        $stmt = $this->pdo->prepare(
            "UPDATE products SET stock_status = :status WHERE id = :id"
        );
        $stmt->execute([
            'id' => $id,
            'status' => $status
        ]);
    }

    public function delete(int $id): void
    {
        $stmt = $this->pdo->prepare(
            "DELETE FROM products WHERE id = :id"
        );
        $stmt->execute(['id' => $id]);
    }
    
    public function update(int $id, array $data): void
    {
        $stmt = $this->pdo->prepare(
            "UPDATE products 
            SET name = :name, price = :price, weight = :weight, download_link = :download_link
            WHERE id = :id"
        );

        // Clear opposite type fields based on product type
        $weight = null;
        $downloadLink = null;
        
        if (isset($data['type']) && $data['type'] === 'physical') {
            $weight = isset($data['weight']) ? (float)$data['weight'] : null;
        } elseif (isset($data['type']) && $data['type'] === 'digital') {
            $downloadLink = $data['download_link'] ?? null;
        } else {
            // If no type specified, use provided values
            $weight = isset($data['weight']) ? (float)$data['weight'] : null;
            $downloadLink = $data['download_link'] ?? null;
        }

        $stmt->execute([
            'id' => $id,
            'name' => $data['name'],
            'price' => (float)$data['price'],
            'weight' => $weight,
            'download_link' => $downloadLink
        ]);
    }


    private function hydrate(array $row): Product{
        if($row['type'] ==='physical'){
            $product = new PhysicalProduct($row['name'],(float)$row['price'],(float)$row['weight']);
        }elseif($row['type']==='digital'){
            $product = new DigitalProduct($row['name'],(float)$row['price'],$row['download_link']);
        }else{
            throw new InvalidArgumentException('Invalid product type in database.');
        }

        $product->setId((int)$row['id']);

        return $product;
    }
}
?>